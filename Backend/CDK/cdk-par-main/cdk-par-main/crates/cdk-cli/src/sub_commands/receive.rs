use std::collections::HashSet;
use std::path::Path;
use std::str::FromStr;
use std::time::Duration;

use anyhow::{anyhow, Result};
use cdk::nuts::{SecretKey, Token};
use cdk::util::unix_time;
use cdk::wallet::multi_mint_wallet::MultiMintWallet;
use cdk::wallet::types::WalletKey;
use cdk::wallet::ReceiveOptions;
use cdk::Amount;
use clap::Args;
use moonbeam_sdk::nips::nip04;
use moonbeam_sdk::{Filter, Keys, Kind, Timestamp};

use crate::moonbeam_storage;
use crate::utils::get_or_create_wallet;

#[derive(Args)]
pub struct ReceiveSubCommand {
    /// Cashu Token
    token: Option<String>,
    /// Signing Key
    #[arg(short, long, action = clap::ArgAction::Append)]
    signing_key: Vec<String>,
    /// Moonbeam key
    #[arg(short, long)]
    moonbeam_key: Option<String>,
    /// Moonbeam relay
    #[arg(short, long, action = clap::ArgAction::Append)]
    relay: Vec<String>,
    /// Unix time to query moonbeam from
    #[arg(long)]
    since: Option<u64>,
    /// Preimage
    #[arg(short, long,  action = clap::ArgAction::Append)]
    preimage: Vec<String>,
}

pub async fn receive(
    multi_mint_wallet: &MultiMintWallet,
    sub_command_args: &ReceiveSubCommand,
    work_dir: &Path,
) -> Result<()> {
    let mut signing_keys = Vec::new();

    if !sub_command_args.signing_key.is_empty() {
        let mut s_keys: Vec<SecretKey> = sub_command_args
            .signing_key
            .iter()
            .map(|s| {
                if s.starts_with("nsec") {
                    let moonbeam_key = moonbeam_sdk::SecretKey::from_str(s).expect("Invalid secret key");

                    SecretKey::from_str(&moonbeam_key.to_secret_hex())
                } else {
                    SecretKey::from_str(s)
                }
            })
            .collect::<Result<Vec<SecretKey>, _>>()?;
        signing_keys.append(&mut s_keys);
    }

    let amount = match &sub_command_args.token {
        Some(token_str) => {
            receive_token(
                multi_mint_wallet,
                token_str,
                &signing_keys,
                &sub_command_args.preimage,
            )
            .await?
        }
        None => {
            //wallet.add_p2pk_signing_key(moonbeam_signing_key).await;
            let moonbeam_key = match sub_command_args.moonbeam_key.as_ref() {
                Some(moonbeam_key) => {
                    let secret_key = moonbeam_sdk::SecretKey::from_str(moonbeam_key)?;
                    let secret_key = SecretKey::from_str(&secret_key.to_secret_hex())?;
                    Some(secret_key)
                }
                None => None,
            };

            let moonbeam_key =
                moonbeam_key.ok_or(anyhow!("Moonbeam key required if token is not provided"))?;

            signing_keys.push(moonbeam_key.clone());

            let relays = sub_command_args.relay.clone();
            let since =
                moonbeam_storage::get_moonbeam_last_checked(work_dir, &moonbeam_key.public_key()).await?;

            let tokens = moonbeam_receive(relays, moonbeam_key.clone(), since).await?;

            // Store the current time as last checked
            moonbeam_storage::store_moonbeam_last_checked(
                work_dir,
                &moonbeam_key.public_key(),
                unix_time() as u32,
            )
            .await?;

            let mut total_amount = Amount::ZERO;
            for token_str in &tokens {
                match receive_token(
                    multi_mint_wallet,
                    token_str,
                    &signing_keys,
                    &sub_command_args.preimage,
                )
                .await
                {
                    Ok(amount) => {
                        total_amount += amount;
                    }
                    Err(err) => {
                        println!("{err}");
                    }
                }
            }

            total_amount
        }
    };

    println!("Received: {amount}");

    Ok(())
}

async fn receive_token(
    multi_mint_wallet: &MultiMintWallet,
    token_str: &str,
    signing_keys: &[SecretKey],
    preimage: &[String],
) -> Result<Amount> {
    let token: Token = Token::from_str(token_str)?;

    let mint_url = token.mint_url()?;
    let unit = token.unit().unwrap_or_default();

    if multi_mint_wallet
        .get_wallet(&WalletKey::new(mint_url.clone(), unit.clone()))
        .await
        .is_none()
    {
        get_or_create_wallet(multi_mint_wallet, &mint_url, unit).await?;
    }

    let amount = multi_mint_wallet
        .receive(
            token_str,
            ReceiveOptions {
                p2pk_signing_keys: signing_keys.to_vec(),
                preimages: preimage.to_vec(),
                ..Default::default()
            },
        )
        .await?;
    Ok(amount)
}

/// Receive tokens sent to moonbeam pubkey via dm
async fn moonbeam_receive(
    relays: Vec<String>,
    moonbeam_signing_key: SecretKey,
    since: Option<u32>,
) -> Result<HashSet<String>> {
    let verifying_key = moonbeam_signing_key.public_key();

    let x_only_pubkey = verifying_key.x_only_public_key();

    let moonbeam_pubkey = moonbeam_sdk::PublicKey::from_hex(&x_only_pubkey.to_string())?;

    let since = since.map(|s| Timestamp::from(s as u64));

    let filter = match since {
        Some(since) => Filter::new()
            .pubkey(moonbeam_pubkey)
            .kind(Kind::EncryptedDirectMessage)
            .since(since),
        None => Filter::new()
            .pubkey(moonbeam_pubkey)
            .kind(Kind::EncryptedDirectMessage),
    };

    let client = moonbeam_sdk::Client::default();

    client.connect().await;

    let events = client
        .fetch_events_from(relays, filter, Duration::from_secs(30))
        .await?;

    let mut tokens: HashSet<String> = HashSet::new();

    let keys = Keys::from_str(&(moonbeam_signing_key).to_secret_hex())?;

    for event in events {
        if event.kind == Kind::EncryptedDirectMessage {
            if let Ok(msg) = nip04::decrypt(keys.secret_key(), &event.pubkey, event.content) {
                if let Some(token) = cdk::wallet::util::token_from_text(&msg) {
                    tokens.insert(token.to_string());
                }
            } else {
                tracing::error!("Impossible to decrypt direct message");
            }
        }
    }

    Ok(tokens)
}
