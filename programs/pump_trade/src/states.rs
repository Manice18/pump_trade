use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct GlobalConfig {
    pub admin: Pubkey,
    pub fee_recipient: Pubkey,
    pub fee_percentage: u8, // fee_percentage is in basis points (1% = 100)
    pub bump: u8,
}
