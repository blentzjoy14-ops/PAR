{
  config,
  lib,
  pkgs,
  ...
}:

with lib;

let
  cfg = config.services.portal-rest;
in
{
  options.services.portal-rest = {
    enable = mkEnableOption "Portal rest api";

    package = mkOption {
      type = types.package;
      default = pkgs.portal-rest;
      description = "The portal-rest package to use.";
    };

    authToken = mkOption {
      type = types.str;
      description = "Auth token to use authenticate clients";
    };

    moonbeamKey = mkOption {
      type = types.str;
      description = "Moonbeam private key in nsec format";
    };

    moonbeamRelays = mkOption {
      type = types.listOf types.str;
      default = [ "wss://relay.moonbeam.net" "wss://relay.damus.io" ];
      description = "List of Moonbeam relay URLs";
    };

    nwcUrl = mkOption {
      type = types.nullOr types.str;
      default = null;
      description = "Moonbeam Wallet Connect URL (optional)";
    };

    moonbeamSubkeyProof = mkOption {
      type = types.nullOr types.str;
      default = null;
      description = "Moonbeam subkey proof JSON (optional)";
    };

    user = mkOption {
      type = types.str;
      default = "portal-rest";
      description = "User account under which portal-rest runs";
    };

    group = mkOption {
      type = types.str;
      default = "portal-rest";
      description = "Group under which portal-rest runs";
    };

    rustLog = mkOption {
      type = types.str;
      default = "info";
      description = "Rust log level";
    };
  };

  config =
    let
      # Combine all environment variables
      envConfig = {
        PORTAL__AUTH__AUTH_TOKEN = cfg.authToken;
        PORTAL__MOONBEAM__PRIVATE_KEY = cfg.moonbeamKey;
        PORTAL__MOONBEAM__RELAYS = lib.concatStringsSep "," cfg.moonbeamRelays;
        RUST_LOG = cfg.rustLog;
        PORTAL__WALLET__LN_BACKEND = "none";
        PORTAL__INFO__LISTEN_PORT = "3000";
      } // lib.optionalAttrs (cfg.nwcUrl != null) {
        PORTAL__WALLET__LN_BACKEND = "nwc";
        PORTAL__WALLET__NWC__URL = cfg.nwcUrl;
      } // lib.optionalAttrs (cfg.moonbeamSubkeyProof != null) {
        PORTAL__MOONBEAM__SUBKEY_PROOF = cfg.moonbeamSubkeyProof;
      };
    in
    mkIf cfg.enable {
      systemd.services.portal-rest = {
        description = "Portal rest api";
        wantedBy = [ "multi-user.target" ];
        wants = [ "network-online.target" ];
        after = [ "network-online.target" ];

        environment = envConfig;

        serviceConfig = {
          ExecStart = "${lib.getExe cfg.package}";
          Restart = "always";
          ProtectSystem = "strict";
          ProtectHome = false;
          PrivateTmp = true;
          NoNewPrivileges = true;
          StateDirectory = "portal-rest";
          User = cfg.user;
          Group = cfg.group;
        };
      };

      users.users.${cfg.user} = {
        isSystemUser = true;
        group = cfg.group;
        home = "/var/lib/portal-rest";
        createHome = true;             
      };
      users.groups.${cfg.group} = {};
    };
}