use anchor_lang::prelude::*;

use crate::states::GlobalConfig;
use crate::utils::constants::GLOBAL_CONFIG_SEED;
use crate::utils::errors::PumpTradeError;

#[derive(Accounts)]
pub struct InitializeGlobalConfig<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(
        init,
        payer = admin,
        space = 8 + GlobalConfig::INIT_SPACE,
        seeds = [GLOBAL_CONFIG_SEED],
        bump
    )]
    pub global_config: Account<'info, GlobalConfig>,

    pub system_program: Program<'info, System>,
}

impl<'info> InitializeGlobalConfig<'info> {
    fn initialize(
        &mut self,
        fee_percentage: u8,
        fee_recipient: Pubkey,
        bump: &InitializeGlobalConfigBumps,
    ) -> Result<()> {
        require!(
            fee_percentage.saturating_div(100) <= 100,
            PumpTradeError::InvalidFeePercentage
        );

        self.global_config.set_inner(GlobalConfig {
            admin: self.admin.key(),
            fee_recipient: fee_recipient,
            fee_percentage: fee_percentage,
            bump: bump.global_config,
        });

        Ok(())
    }
}

pub fn handle_initialize_global_config(
    ctx: Context<InitializeGlobalConfig>,
    fee_percentage: u8,
    fee_recipient: Pubkey,
) -> Result<()> {
    ctx.accounts
        .initialize(fee_percentage, fee_recipient, &ctx.bumps)
}
