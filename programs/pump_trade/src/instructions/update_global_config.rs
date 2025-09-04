use anchor_lang::prelude::*;

use crate::states::GlobalConfig;
use crate::utils::constants::GLOBAL_CONFIG_SEED;
use crate::utils::errors::PumpTradeError;

#[derive(Accounts)]
pub struct UpdateConfig<'info> {
    #[account(
        mut,
        has_one = admin,
        seeds = [GLOBAL_CONFIG_SEED],
        bump = global_config.bump
    )]
    pub global_config: Account<'info, GlobalConfig>,

    pub admin: Signer<'info>,
}

impl<'info> UpdateConfig<'info> {
    fn update(&mut self, fee_percentage: u8, fee_recipient: Pubkey) -> Result<()> {
        require!(
            fee_percentage.saturating_div(100) <= 100,
            PumpTradeError::InvalidFeePercentage
        );
        require!(
            self.global_config.admin == self.admin.key(),
            PumpTradeError::Unauthorized
        );

        self.global_config.fee_percentage = fee_percentage;
        self.global_config.fee_recipient = fee_recipient;
        Ok(())
    }
}

pub fn handle_update_global_config(
    ctx: Context<UpdateConfig>,
    fee_percentage: u8,
    fee_recipient: Pubkey,
) -> Result<()> {
    ctx.accounts.update(fee_percentage, fee_recipient)
}
