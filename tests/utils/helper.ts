import { PublicKey } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import { getKeypairFromFile } from "@solana-developers/helpers";

const PUMP_FUN_PROGRAM = new PublicKey(
  "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
);
const FEE_PROGRAM = new PublicKey(
  "pfeeUxB6jkeY1Hxd7CsFCAjcbHA9rWtchMGdZ6VojVZ"
);

const GLOBAL_CONFIG_SEED = Buffer.from("global_config");

// Pump Fun Seed Strings
const PUMP_GLOBAL_SEED = Buffer.from("global");
const BONDING_CURVE_SEED = Buffer.from("bonding-curve");
const EVENT_AUTHORITY_SEED = Buffer.from("__event_authority");
const GLOBAL_VOLUME_ACCUMULATOR_SEED = Buffer.from("global_volume_accumulator");
const USER_VOLUME_ACCUMULATOR_SEED = Buffer.from("user_volume_accumulator");
const CREATOR_VAULT_SEED = Buffer.from("creator-vault");
const FEE_CONFIG_SEED = Buffer.from("fee_config");

const RPC_HTTP_URL = "https://api.devnet.solana.com";
const RPC_WS_URL = "wss://api.devnet.solana.com";

const connection = new anchor.web3.Connection(RPC_HTTP_URL, {
  wsEndpoint: RPC_WS_URL,
});

async function pumpTradeSetup() {
  let platformAdmin: anchor.Wallet;
  let provider: anchor.AnchorProvider;

  platformAdmin = new anchor.Wallet(
    await getKeypairFromFile("./keys/admin_key.json") // pumbgc1W9t45X23U1TG79kMZz4ocPyvgS3AhRNQkcgt
  );
  provider = new anchor.AnchorProvider(
    connection,
    platformAdmin,
    anchor.AnchorProvider.defaultOptions()
  );

  return { platformAdmin: platformAdmin, platformProvider: provider };
}

export {
  PUMP_FUN_PROGRAM,
  FEE_PROGRAM,
  GLOBAL_CONFIG_SEED,
  PUMP_GLOBAL_SEED,
  BONDING_CURVE_SEED,
  EVENT_AUTHORITY_SEED,
  GLOBAL_VOLUME_ACCUMULATOR_SEED,
  USER_VOLUME_ACCUMULATOR_SEED,
  CREATOR_VAULT_SEED,
  FEE_CONFIG_SEED,
  pumpTradeSetup,
  connection,
};
