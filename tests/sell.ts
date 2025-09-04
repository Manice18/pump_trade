import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import {
  Keypair,
  PublicKey,
  SystemProgram,
  TransactionMessage,
  VersionedTransaction,
} from "@solana/web3.js";
import { getKeypairFromFile } from "@solana-developers/helpers";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getMint,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { BN } from "bn.js";
import { PumpTrade } from "../target/types/pump_trade";
import {
  PUMP_FUN_PROGRAM,
  FEE_PROGRAM,
  GLOBAL_CONFIG_SEED,
  PUMP_GLOBAL_SEED,
  BONDING_CURVE_SEED,
  EVENT_AUTHORITY_SEED,
  CREATOR_VAULT_SEED,
  FEE_CONFIG_SEED,
  pumpTradeSetup,
  connection,
} from "./utils/helper";

describe("Sell", () => {
  let program = anchor.workspace.pumpTrade as Program<PumpTrade>;
  let admin: anchor.Wallet;
  let provider: anchor.AnchorProvider;

  const mint = new PublicKey("9YbqriD7XXbJNX1X4YiksNXGtoGeQ656JBFLjEAmJS44");
  const FEE_RECIPIENT = new PublicKey(
    "feeBmZES9Vp5UgXvEX6e9McZwuaF57xHaL3Uew5aN54"
  );
  const PUMP_FUN_FEE_RECIPIENT = new PublicKey(
    "68yFSZxzLWJXkxxRGydZ63C6mHx1NLEDWmwN9Lb5yySg"
  );

  let user: Keypair;

  before(async () => {
    let { platformAdmin, platformProvider } = await pumpTradeSetup();
    admin = platformAdmin;
    provider = platformProvider;
    program = new anchor.Program(program.idl, provider);

    user = await getKeypairFromFile("./keys/user_key.json"); // traMfpGKzmjmnVD1RQCxDxXaraUcxxJH9BQ61DGfd76
  });

  it.only("Sell Token", async () => {
    const globalConfig = PublicKey.findProgramAddressSync(
      [GLOBAL_CONFIG_SEED],
      program.programId
    )[0];

    // Pump Fun Accounts
    const [global] = PublicKey.findProgramAddressSync(
      [PUMP_GLOBAL_SEED],
      PUMP_FUN_PROGRAM
    );
    const [bondingCurve] = PublicKey.findProgramAddressSync(
      [BONDING_CURVE_SEED, mint.toBuffer()],
      PUMP_FUN_PROGRAM
    );
    const [userAta] = PublicKey.findProgramAddressSync(
      [
        user.publicKey.toBuffer(),
        Buffer.from([
          6, 221, 246, 225, 215, 101, 161, 147, 217, 203, 225, 70, 206, 235,
          121, 172, 28, 180, 133, 237, 95, 91, 55, 145, 58, 140, 245, 133, 126,
          255, 0, 169,
        ]),
        mint.toBuffer(),
      ],
      ASSOCIATED_TOKEN_PROGRAM_ID
    );
    const [bondingCurveAta] = PublicKey.findProgramAddressSync(
      [
        bondingCurve.toBuffer(),
        Buffer.from([
          6, 221, 246, 225, 215, 101, 161, 147, 217, 203, 225, 70, 206, 235,
          121, 172, 28, 180, 133, 237, 95, 91, 55, 145, 58, 140, 245, 133, 126,
          255, 0, 169,
        ]),
        mint.toBuffer(),
      ],
      ASSOCIATED_TOKEN_PROGRAM_ID
    );
    const [eventAuthority] = PublicKey.findProgramAddressSync(
      [EVENT_AUTHORITY_SEED],
      PUMP_FUN_PROGRAM
    );
    const [feeConfig] = PublicKey.findProgramAddressSync(
      [
        FEE_CONFIG_SEED,
        Buffer.from([
          1, 86, 224, 246, 147, 102, 90, 207, 68, 219, 21, 104, 191, 23, 91,
          170, 81, 137, 203, 151, 245, 210, 255, 59, 101, 93, 43, 182, 253, 109,
          24, 176,
        ]),
      ],
      FEE_PROGRAM
    );

    const bondingCurveInfo = await connection.getAccountInfo(bondingCurve);
    if (!bondingCurveInfo) {
      throw new Error("Bonding curve not found");
    }
    const creatorPubkey = new PublicKey(bondingCurveInfo.data.slice(49, 81));
    const [creatorVault] = PublicKey.findProgramAddressSync(
      [CREATOR_VAULT_SEED, creatorPubkey.toBuffer()],
      PUMP_FUN_PROGRAM
    );

    // console.log("=== PUMP FUN SELL ACCOUNTS ===");
    // console.log("global", global.toBase58());
    // console.log("Bonding Curve", bondingCurve.toBase58());
    // console.log("creatorVault", creatorVault.toBase58());
    // console.log("userAta", userAta.toBase58());
    // console.log("bondingCurveAta", bondingCurveAta.toBase58());
    // console.log("eventAuthority", eventAuthority.toBase58());
    // console.log("feeConfig", feeConfig.toBase58());
    // console.log("feeProgram", FEE_PROGRAM.toBase58());
    // console.log("tokenProgram", TOKEN_PROGRAM_ID.toBase58());
    // console.log("systemProgram", SystemProgram.programId.toBase58());
    // console.log("pumpFunProgram", PUMP_FUN_PROGRAM.toBase58());
    // console.log(
    //   "associatedTokenProgram",
    //   ASSOCIATED_TOKEN_PROGRAM_ID.toBase58()
    // );
    // console.log("mint: ", mint.toBase58());
    // console.log("Pump Fun Fee Recipient: ", PUMP_FUN_FEE_RECIPIENT.toBase58());

    // console.log("=== Pump Trade Accounts ===");
    // console.log("globalConfig", globalConfig.toBase58());

    const mintInfo = await getMint(connection, mint);

    const slippageTolerance = 1; // 1% slippage tolerance
    const tokenAmount = 2000; // Token to sell
    const tokenAmountBN = new BN(tokenAmount * Math.pow(10, mintInfo.decimals)); // Assuming 6 decimals

    const simIx = await program.methods
      .sellToken(tokenAmountBN, new BN(0))
      .accountsStrict({
        user: user.publicKey,
        globalConfig,
        mint,
        userTokenAccount: userAta,
        protocolFeeRecipient: FEE_RECIPIENT,
        global,
        feeRecipient: PUMP_FUN_FEE_RECIPIENT,
        bondingCurve,
        associatedBondingCurve: bondingCurveAta,
        creatorVault,
        eventAuthority,
        feeConfig,
        feeProgram: FEE_PROGRAM,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        pumpFunProgram: PUMP_FUN_PROGRAM,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      })
      .instruction();

    const simMessage = new TransactionMessage({
      instructions: [simIx],
      payerKey: user.publicKey,
      recentBlockhash: (await connection.getLatestBlockhash()).blockhash,
    }).compileToV0Message();

    const simTx = new VersionedTransaction(simMessage);
    simTx.sign([user]);

    const simResult = await connection.simulateTransaction(simTx);

    const solReceivedLog = simResult.value.logs?.find((l) =>
      l.includes("SOL received without fee")
    );
    const solReceived = solReceivedLog
      ? parseInt(solReceivedLog.split(": ")[2], 10)
      : 0;

    // Apply 1% slippage tolerance
    const minSolOutput = Math.floor(
      (solReceived * (100 - slippageTolerance)) / 100
    );
    const minSolOutputBN = new BN(minSolOutput);

    const ix = await program.methods
      .sellToken(tokenAmountBN, minSolOutputBN)
      .accountsStrict({
        user: user.publicKey,
        globalConfig,
        mint,
        userTokenAccount: userAta,
        protocolFeeRecipient: FEE_RECIPIENT,
        global,
        feeRecipient: PUMP_FUN_FEE_RECIPIENT,
        bondingCurve,
        associatedBondingCurve: bondingCurveAta,
        creatorVault,
        eventAuthority,
        feeConfig,
        feeProgram: FEE_PROGRAM,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        pumpFunProgram: PUMP_FUN_PROGRAM,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      })
      .instruction();

    const latestBlockHash = await connection.getLatestBlockhash();
    const message = new TransactionMessage({
      instructions: [ix],
      payerKey: user.publicKey,
      recentBlockhash: latestBlockHash.blockhash,
    }).compileToV0Message();
    const tx = new VersionedTransaction(message);
    tx.sign([user]);
    const signature = await connection.sendTransaction(tx);
    await provider.connection.confirmTransaction({
      blockhash: latestBlockHash.blockhash,
      lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
      signature,
    });
    console.log("Sell Token Signature: ", signature);
  });
});
