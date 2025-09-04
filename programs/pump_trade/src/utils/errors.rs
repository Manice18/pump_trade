use anchor_lang::prelude::*;

#[error_code]
pub enum PumpTradeError {
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Slippage Exceeded")]
    SlippageExceeded,
    #[msg("Invalid fee percentage")]
    InvalidFeePercentage,
    #[msg("Insufficient Funds")]
    InsufficientFunds,
    #[msg("Invalid fee recipient")]
    InvalidFeeRecipient,
    #[msg("Overflow")]
    Overflow,
}
