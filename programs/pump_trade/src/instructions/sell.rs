use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token_interface::{Mint, TokenAccount, TokenInterface},
};

use crate::{
    states::GlobalConfig,
    utils::{
        constants::{GLOBAL_CONFIG_SEED, PUMP_FUN_PROGRAM_ID},
        errors::PumpTradeError,
    },
};

#[derive(Accounts)]
pub struct Sell<'info> {
    #[account(mut)]
    pub user: Signer<'info>,

    #[account(
        seeds = [GLOBAL_CONFIG_SEED],
        bump = global_config.bump
    )]
    pub global_config: Account<'info, GlobalConfig>,

    pub mint: InterfaceAccount<'info, Mint>,

    #[account(
        init_if_needed,
        payer = user,
        associated_token::mint = mint,
        associated_token::authority = user,
        associated_token::token_program = token_program
    )]
    pub user_token_account: InterfaceAccount<'info, TokenAccount>,

    /// CHECK: Protocol fee recipient from global config
    #[account(
        mut,
        address = global_config.fee_recipient
    )]
    pub protocol_fee_recipient: UncheckedAccount<'info>,

    // Pump Fun Accounts
    pub global: AccountInfo<'info>,
    #[account(mut)]
    pub fee_recipient: AccountInfo<'info>,
    #[account(mut)]
    pub bonding_curve: AccountInfo<'info>,
    #[account(mut)]
    pub associated_bonding_curve: AccountInfo<'info>,
    #[account(mut)]
    pub creator_vault: AccountInfo<'info>,
    pub event_authority: AccountInfo<'info>,
    #[account(mut)]
    pub fee_config: AccountInfo<'info>,
    #[account(mut)]
    pub fee_program: AccountInfo<'info>,

    /// CHECK: Pump.fun program
    #[account(address = PUMP_FUN_PROGRAM_ID)]
    pub pump_fun_program: UncheckedAccount<'info>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub token_program: Interface<'info, TokenInterface>,
    pub system_program: Program<'info, System>,
}

impl<'info> Sell<'info> {
    fn sell(&mut self, amount: u64, min_sol_output: u64) -> Result<()> {
        let global_config = &self.global_config;
        let user_balance_before = self.user.lamports();

        let ix = anchor_lang::solana_program::instruction::Instruction {
            program_id: self.pump_fun_program.key(),
            accounts: vec![
                AccountMeta::new_readonly(self.global.key(), false),
                AccountMeta {
                    pubkey: self.fee_recipient.key(),
                    is_signer: false,
                    is_writable: true,
                },
                AccountMeta::new_readonly(self.mint.key(), false),
                AccountMeta {
                    pubkey: self.bonding_curve.key(),
                    is_signer: false,
                    is_writable: true,
                },
                AccountMeta {
                    pubkey: self.associated_bonding_curve.key(),
                    is_signer: false,
                    is_writable: true,
                },
                AccountMeta {
                    pubkey: self.user_token_account.key(),
                    is_signer: false,
                    is_writable: true,
                },
                AccountMeta::new(self.user.key(), true),
                AccountMeta::new_readonly(self.system_program.key(), false),
                AccountMeta {
                    pubkey: self.creator_vault.key(),
                    is_signer: false,
                    is_writable: true,
                },
                AccountMeta::new_readonly(self.token_program.key(), false),
                AccountMeta::new_readonly(self.event_authority.key(), false),
                AccountMeta::new_readonly(self.pump_fun_program.key(), false),
                AccountMeta {
                    pubkey: self.fee_config.key(),
                    is_signer: false,
                    is_writable: true,
                },
                AccountMeta {
                    pubkey: self.fee_program.key(),
                    is_signer: false,
                    is_writable: true,
                },
            ],
            data: {
                let mut data = vec![51, 230, 133, 164, 1, 127, 131, 173]; // sell discriminator
                data.extend_from_slice(&amount.to_le_bytes());
                data.extend_from_slice(&min_sol_output.to_le_bytes());
                data
            },
        };

        let pump_fun_accounts = vec![
            self.global.to_account_info(),
            self.fee_recipient.to_account_info(),
            self.mint.to_account_info(),
            self.bonding_curve.to_account_info(),
            self.associated_bonding_curve.to_account_info(),
            self.user_token_account.to_account_info(),
            self.user.to_account_info(),
            self.system_program.to_account_info(),
            self.creator_vault.to_account_info(),
            self.token_program.to_account_info(),
            self.event_authority.to_account_info(),
            self.pump_fun_program.to_account_info(),
            self.fee_config.to_account_info(),
            self.fee_program.to_account_info(),
        ];

        anchor_lang::solana_program::program::invoke(&ix, &pump_fun_accounts)?;

        let user_balance_after = self.user.lamports();
        let sol_received = user_balance_after
            .checked_sub(user_balance_before)
            .ok_or(PumpTradeError::Overflow)?;

        // Calculate our protocol fee from received SOL
        let protocol_fee_amount = sol_received
            .checked_mul(global_config.fee_percentage as u64)
            .ok_or(PumpTradeError::Overflow)?
            .checked_div(10000) // fee_percentage is in basis points
            .ok_or(PumpTradeError::Overflow)?;

        // Transfer protocol fee to our fee recipient
        if protocol_fee_amount > 0 {
            let fee_transfer_ix = anchor_lang::solana_program::system_instruction::transfer(
                &self.user.key(),
                &self.protocol_fee_recipient.key(),
                protocol_fee_amount,
            );

            anchor_lang::solana_program::program::invoke(
                &fee_transfer_ix,
                &[
                    self.user.to_account_info(),
                    self.protocol_fee_recipient.to_account_info(),
                    self.system_program.to_account_info(),
                ],
            )?;
        }

        // Verify minimum SOL received after fee (slippage protection)
        let net_sol_received = sol_received
            .checked_sub(protocol_fee_amount)
            .ok_or(PumpTradeError::Overflow)?;

        require!(
            net_sol_received >= min_sol_output,
            PumpTradeError::SlippageExceeded
        );

        msg!("Sell successful");
        msg!("User balance before: {}", user_balance_before);
        msg!("User balance after: {}", user_balance_after);
        msg!("SOL received without fee: {}", sol_received);
        msg!("Protocol fee amount: {}", protocol_fee_amount);
        msg!(
            "Net SOL received with {}% fee: {}",
            global_config.fee_percentage.saturating_div(100),
            net_sol_received
        );

        Ok(())
    }
}

pub fn handle_sell_token(ctx: Context<Sell>, amount: u64, min_sol_output: u64) -> Result<()> {
    ctx.accounts.sell(amount, min_sol_output)
}
