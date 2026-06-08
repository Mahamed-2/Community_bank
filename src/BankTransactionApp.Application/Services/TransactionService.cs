using BankTransactionApp.Application.DTOs;
using BankTransactionApp.Application.Interfaces;
using BankTransactionApp.Domain.Entities;
using BankTransactionApp.Domain.Interfaces;

namespace BankTransactionApp.Application.Services;

public class TransactionService(
    ITransactionRepository transactionRepository,
    IAccountRepository accountRepository) : ITransactionService
{
    private readonly ITransactionRepository _transactionRepository = transactionRepository;
    private readonly IAccountRepository _accountRepository = accountRepository;

    public async Task<IEnumerable<TransactionResponseDto>> GetAllTransactionsAsync()
    {
        var transactions = await _transactionRepository.GetAllAsync();
        return transactions.Select(t => MapToResponseDto(t));
    }

    public async Task<TransactionResponseDto> GetTransactionByIdAsync(int id)
    {
        var transaction = await _transactionRepository.GetByIdAsync(id)
            ?? throw new InvalidOperationException($"Transaction with ID {id} was not found.");

        return MapToResponseDto(transaction);
    }

    public async Task<IEnumerable<TransactionResponseDto>> GetTransactionsByAccountIdAsync(int accountId)
    {
        // Verify account exists first
        var account = await _accountRepository.GetByIdAsync(accountId)
            ?? throw new InvalidOperationException($"Account with ID {accountId} was not found.");

        var transactions = await _transactionRepository.GetByAccountIdAsync(accountId);
        return transactions.Select(t => MapToResponseDto(t));
    }

    public async Task<TransactionResponseDto> CreateTransactionAsync(CreateTransactionDto dto)
    {
        // Validation: amount cannot be zero or produce an overdraft below a threshold
        if (dto.Amount == 0)
            throw new ArgumentException("Transaction amount cannot be zero.", nameof(dto));

        // Verify the account exists
        var account = await _accountRepository.GetByIdAsync(dto.AccountId)
            ?? throw new InvalidOperationException(
                $"Account with ID {dto.AccountId} was not found.");

        // For withdrawals (negative amounts), check sufficient balance
        if (dto.Amount < 0 && account.Balance + dto.Amount < 0)
            throw new InvalidOperationException(
                $"Insufficient balance. Current balance: {account.Balance:C}, " +
                $"requested withdrawal: {Math.Abs(dto.Amount):C}");

        var transaction = new Transaction
        {
            Amount = dto.Amount,
            Description = dto.Description,
            TransactionDate = DateTime.UtcNow,
            AccountId = dto.AccountId
        };

        // Update account balance
        account.Balance += dto.Amount;
        await _accountRepository.UpdateAsync(account);

        var created = await _transactionRepository.AddAsync(transaction);
        return MapToResponseDto(created, account.AccountNumber);
    }

    public async Task DeleteTransactionAsync(int id)
    {
        var transaction = await _transactionRepository.GetByIdAsync(id)
            ?? throw new InvalidOperationException($"Transaction with ID {id} was not found.");

        // Reverse the balance effect
        var account = await _accountRepository.GetByIdAsync(transaction.AccountId);
        if (account is not null)
        {
            account.Balance -= transaction.Amount;
            await _accountRepository.UpdateAsync(account);
        }

        await _transactionRepository.DeleteAsync(id);
    }

    private static TransactionResponseDto MapToResponseDto(
        Transaction transaction, string accountNumber = "") =>
        new(
            transaction.Id,
            transaction.Amount,
            transaction.TransactionDate,
            transaction.Description,
            transaction.AccountId,
            accountNumber
        );
}
