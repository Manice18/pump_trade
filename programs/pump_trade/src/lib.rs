use anchor_lang::prelude::*;

mod instructions;
mod states;
mod utils;

use instructions::*;

declare_id!("3j5WZSW6ZGbdNE9FBvn5fjJUt4HZzqTCKbuvLugps6cM");

#[program]
pub mod pump_trade {
    use super::*;

    pub fn initialize_global_config(
        ctx: Context<InitializeGlobalConfig>,
        fee_percentage: u8,
        fee_recipient: Pubkey,
    ) -> Result<()> {
        instructions::initialize_global_config::handle_initialize_global_config(
            ctx,
            fee_percentage,
            fee_recipient,
        )
    }

    pub fn update_global_config(
        ctx: Context<UpdateConfig>,
        fee_percentage: u8,
        fee_recipient: Pubkey,
    ) -> Result<()> {
        instructions::update_global_config::handle_update_global_config(
            ctx,
            fee_percentage,
            fee_recipient,
        )
    }

    pub fn buy_token(
        ctx: Context<Buy>,
        amount: u64,
        max_sol_cost: u64,
        min_tokens_out: u64,
    ) -> Result<()> {
        instructions::buy::handle_buy_token(ctx, amount, max_sol_cost, min_tokens_out)
    }

    pub fn sell_token(ctx: Context<Sell>, amount: u64, min_sol_output: u64) -> Result<()> {
        instructions::sell::handle_sell_token(ctx, amount, min_sol_output)
    }
}
