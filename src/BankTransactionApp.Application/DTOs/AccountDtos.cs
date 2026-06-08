namespace BankTransactionApp.Application.DTOs;

// Request DTOs
public record CreateAccountDto(
    string AccountNumber,
    string OwnerName,
    decimal InitialBalance
);

public record UpdateAccountDto(
    string OwnerName
);

// Response DTOs
public record AccountResponseDto(
    int Id,
    string AccountNumber,
    string OwnerName,
    decimal Balance,
    int TransactionCount
);

public record AccountDetailResponseDto(
    int Id,
    string AccountNumber,
    string OwnerName,
    decimal Balance,
    IEnumerable<TransactionResponseDto> Transactions
);
