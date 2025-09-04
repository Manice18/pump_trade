import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import {
  PublicKey,
  SystemProgram,
  TransactionMessage,
  VersionedTransaction,
} from "@solana/web3.js";
import { PumpTrade } from "../target/types/pump_trade";
import { GLOBAL_CONFIG_SEED, connection, pumpTradeSetup } from "./utils/helper";

describe("Initialize Global Config", () => {
  let program = anchor.workspace.pumpTrade as Program<PumpTrade>;
  let admin: anchor.Wallet;
  let provider: anchor.AnchorProvider;

  const FEE_RECIPIENT = new PublicKey(
    "feeBmZES9Vp5UgXvEX6e9McZwuaF57xHaL3Uew5aN54"
  );
  const FEE_PERCENTAGE = 100; // 100 basis points = 1%

  before(async () => {
    let { platformAdmin, platformProvider } = await pumpTradeSetup();
    admin = platformAdmin;
    provider = platformProvider;
    program = new anchor.Program(program.idl, provider);
  });

  it.only("Create Global Config", async () => {
    const globalConfig = PublicKey.findProgramAddressSync(
      [GLOBAL_CONFIG_SEED],
      program.programId
    )[0];

    const ix = await program.methods
      .initializeGlobalConfig(FEE_PERCENTAGE, FEE_RECIPIENT)
      .accountsStrict({
        admin: admin.publicKey,
        globalConfig,
        systemProgram: SystemProgram.programId,
      })
      .instruction();

    const latestBlockHash = await connection.getLatestBlockhash();
    const message = new TransactionMessage({
      instructions: [ix],
      payerKey: admin.publicKey,
      recentBlockhash: latestBlockHash.blockhash,
    }).compileToV0Message();
    const tx = new VersionedTransaction(message);
    tx.sign([admin.payer]);
    const signature = await connection.sendTransaction(tx);
    await provider.connection.confirmTransaction({
      blockhash: latestBlockHash.blockhash,
      lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
      signature,
    });
    console.log("Signature: ", signature);
  });
});
