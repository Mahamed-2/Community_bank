namespace BankTransactionApp.Application.DTOs;

// Request DTOs
public record CreateTransactionDto(
    decimal Amount,
    string Description,
    int AccountId
);

// Response DTOs
public record TransactionResponseDto(
    int Id,
    decimal Amount,
    DateTime TransactionDate,
    string Description,
    int AccountId,
    string AccountNumber
);
