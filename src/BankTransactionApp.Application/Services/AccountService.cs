using BankTransactionApp.Application.DTOs;
using BankTransactionApp.Application.Interfaces;
using BankTransactionApp.Domain.Entities;
using BankTransactionApp.Domain.Interfaces;

namespace BankTransactionApp.Application.Services;

public class AccountService(
    IAccountRepository accountRepository) : IAccountService
{
    private readonly IAccountRepository _accountRepository = accountRepository;

    public async Task<IEnumerable<AccountResponseDto>> GetAllAccountsAsync()
    {
        var accounts = await _accountRepository.GetAllAsync();
        return accounts.Select(MapToResponseDto);
    }

    public async Task<AccountDetailResponseDto> GetAccountByIdAsync(int id)
    {
        var account = await _accountRepository.GetWithTransactionsAsync(id)
            ?? throw new InvalidOperationException($"Account with ID {id} was not found.");

        return new AccountDetailResponseDto(
            account.Id,
            account.AccountNumber,
            account.OwnerName,
            account.Balance,
            account.Transactions.Select(t => new TransactionResponseDto(
                t.Id,
                t.Amount,
                t.TransactionDate,
                t.Description,
                t.AccountId,
                account.AccountNumber
            ))
        );
    }

    public async Task<AccountResponseDto> CreateAccountAsync(CreateAccountDto dto)
    {
        // Validation
        if (string.IsNullOrWhiteSpace(dto.AccountNumber))
            throw new ArgumentException("Account number cannot be empty.", nameof(dto));

        if (string.IsNullOrWhiteSpace(dto.OwnerName))
            throw new ArgumentException("Owner name cannot be empty.", nameof(dto));

        if (dto.InitialBalance < 0)
            throw new ArgumentException("Initial balance cannot be negative.", nameof(dto));

        // Check for duplicate account number
        var existing = await _accountRepository.GetByAccountNumberAsync(dto.AccountNumber);
        if (existing is not null)
            throw new InvalidOperationException(
                $"An account with number '{dto.AccountNumber}' already exists.");

        var account = new Account
        {
            AccountNumber = dto.AccountNumber,
            OwnerName = dto.OwnerName,
            Balance = dto.InitialBalance
        };

        var created = await _accountRepository.AddAsync(account);
        return MapToResponseDto(created);
    }

    public async Task<AccountResponseDto> UpdateAccountAsync(int id, UpdateAccountDto dto)
    {
        var account = await _accountRepository.GetByIdAsync(id)
            ?? throw new InvalidOperationException($"Account with ID {id} was not found.");

        if (string.IsNullOrWhiteSpace(dto.OwnerName))
            throw new ArgumentException("Owner name cannot be empty.", nameof(dto));

        account.OwnerName = dto.OwnerName;
        await _accountRepository.UpdateAsync(account);
        return MapToResponseDto(account);
    }

    public async Task DeleteAccountAsync(int id)
    {
        var account = await _accountRepository.GetByIdAsync(id)
            ?? throw new InvalidOperationException($"Account with ID {id} was not found.");

        await _accountRepository.DeleteAsync(account.Id);
    }

    private static AccountResponseDto MapToResponseDto(Account account) =>
        new(
            account.Id,
            account.AccountNumber,
            account.OwnerName,
            account.Balance,
            account.Transactions?.Count ?? 0
        );
}
