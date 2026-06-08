using BankTransactionApp.Application.DTOs;
using BankTransactionApp.Application.Services;
using BankTransactionApp.Domain.Entities;
using BankTransactionApp.Domain.Interfaces;
using NSubstitute;
using NSubstitute.ReturnsExtensions;

namespace BankTransactionApp.Tests;

/// <summary>
/// Unit tests for AccountService using NSubstitute mocks.
/// Follows the Arrange-Act-Assert (AAA) pattern throughout.
/// </summary>
public class AccountServiceTests
{
    private readonly IAccountRepository _accountRepo = Substitute.For<IAccountRepository>();
    private readonly AccountService _sut;

    public AccountServiceTests()
    {
        _sut = new AccountService(_accountRepo);
    }

    // ─── Test 1: Happy path - Create Account ────────────────────────────────────
    [Fact]
    public async Task CreateAccountAsync_ValidData_ReturnsAccountResponseDto()
    {
        // Arrange
        var dto = new CreateAccountDto("SE1234567890", "Anna Lindström", 5000m);
        _accountRepo.GetByAccountNumberAsync(dto.AccountNumber).ReturnsNull();
        _accountRepo.AddAsync(Arg.Any<Account>()).Returns(callInfo =>
        {
            var acc = callInfo.Arg<Account>();
            acc.Id = 1;
            return acc;
        });

        // Act
        var result = await _sut.CreateAccountAsync(dto);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("SE1234567890", result.AccountNumber);
        Assert.Equal("Anna Lindström", result.OwnerName);
        Assert.Equal(5000m, result.Balance);
    }

    // ─── Test 2: Happy path - Get All Accounts ──────────────────────────────────
    [Fact]
    public async Task GetAllAccountsAsync_ReturnsAllAccounts()
    {
        // Arrange
        var accounts = new List<Account>
        {
            new() { Id = 1, AccountNumber = "ACC001", OwnerName = "Anna", Balance = 1000m },
            new() { Id = 2, AccountNumber = "ACC002", OwnerName = "Björn", Balance = 2500m },
        };
        _accountRepo.GetAllAsync().Returns(accounts);

        // Act
        var result = await _sut.GetAllAccountsAsync();

        // Assert
        Assert.Equal(2, result.Count());
    }

    // ─── Test 3: Edge case - Initial balance exactly zero ───────────────────────
    [Fact]
    public async Task CreateAccountAsync_ZeroInitialBalance_Succeeds()
    {
        // Arrange
        var dto = new CreateAccountDto("SE0000000000", "Erik Svensson", 0m);
        _accountRepo.GetByAccountNumberAsync(dto.AccountNumber).ReturnsNull();
        _accountRepo.AddAsync(Arg.Any<Account>()).Returns(callInfo =>
        {
            var acc = callInfo.Arg<Account>();
            acc.Id = 2;
            return acc;
        });

        // Act
        var result = await _sut.CreateAccountAsync(dto);

        // Assert
        Assert.Equal(0m, result.Balance);
    }

    // ─── Test 4: Invalid input - Negative initial balance ───────────────────────
    [Fact]
    public async Task CreateAccountAsync_NegativeInitialBalance_ThrowsArgumentException()
    {
        // Arrange
        var dto = new CreateAccountDto("SE9999999999", "Lars Nilsson", -500m);

        // Act & Assert
        var exception = await Assert.ThrowsAsync<ArgumentException>(
            () => _sut.CreateAccountAsync(dto));

        Assert.Contains("negativ", exception.Message, StringComparison.OrdinalIgnoreCase);
    }

    // ─── Test 5: Invalid input - Empty owner name ────────────────────────────────
    [Fact]
    public async Task CreateAccountAsync_EmptyOwnerName_ThrowsArgumentException()
    {
        // Arrange
        var dto = new CreateAccountDto("SE1111111111", "  ", 100m);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(
            () => _sut.CreateAccountAsync(dto));
    }

    // ─── Test 6: Error - Account not found by ID ────────────────────────────────
    [Fact]
    public async Task GetAccountByIdAsync_NonExistentId_ThrowsInvalidOperationException()
    {
        // Arrange
        const int nonExistentId = 999;
        _accountRepo.GetWithTransactionsAsync(nonExistentId).ReturnsNull();

        // Act & Assert
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _sut.GetAccountByIdAsync(nonExistentId));

        Assert.Contains("999", exception.Message);
        Assert.Contains("not found", exception.Message, StringComparison.OrdinalIgnoreCase);
    }

    // ─── Test 7: Duplicate account number ────────────────────────────────────────
    [Fact]
    public async Task CreateAccountAsync_DuplicateAccountNumber_ThrowsInvalidOperationException()
    {
        // Arrange
        var existingAccount = new Account
        {
            Id = 1,
            AccountNumber = "SE1234567890",
            OwnerName = "Existing Owner",
            Balance = 1000m,
        };
        var dto = new CreateAccountDto("SE1234567890", "New Owner", 500m);
        _accountRepo.GetByAccountNumberAsync(dto.AccountNumber).Returns(existingAccount);

        // Act & Assert
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _sut.CreateAccountAsync(dto));

        Assert.Contains("already exists", exception.Message, StringComparison.OrdinalIgnoreCase);
    }

    // ─── Test 8: Update account - Valid data ─────────────────────────────────────
    [Fact]
    public async Task UpdateAccountAsync_ValidData_ReturnsUpdatedAccount()
    {
        // Arrange
        const int accountId = 1;
        var existingAccount = new Account
        {
            Id = accountId,
            AccountNumber = "SE1234567890",
            OwnerName = "Old Name",
            Balance = 2000m,
        };
        _accountRepo.GetByIdAsync(accountId).Returns(existingAccount);
        _accountRepo.UpdateAsync(Arg.Any<Account>()).Returns(Task.CompletedTask);

        var dto = new UpdateAccountDto("New Name");

        // Act
        var result = await _sut.UpdateAccountAsync(accountId, dto);

        // Assert
        Assert.Equal("New Name", result.OwnerName);
        await _accountRepo.Received(1).UpdateAsync(Arg.Is<Account>(a => a.OwnerName == "New Name"));
    }

    // ─── Test 9: Delete account - Not found ──────────────────────────────────────
    [Fact]
    public async Task DeleteAccountAsync_NonExistentId_ThrowsInvalidOperationException()
    {
        // Arrange
        const int nonExistentId = 404;
        _accountRepo.GetByIdAsync(nonExistentId).ReturnsNull();

        // Act & Assert
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _sut.DeleteAccountAsync(nonExistentId));
    }

    // ─── Test 10: Repository is called correctly ─────────────────────────────────
    [Fact]
    public async Task CreateAccountAsync_ValidData_CallsRepositoryAddOnce()
    {
        // Arrange
        var dto = new CreateAccountDto("SE5555555555", "Maria Larsson", 750m);
        _accountRepo.GetByAccountNumberAsync(dto.AccountNumber).ReturnsNull();
        _accountRepo.AddAsync(Arg.Any<Account>()).Returns(callInfo => callInfo.Arg<Account>());

        // Act
        await _sut.CreateAccountAsync(dto);

        // Assert — verify AddAsync was called exactly once
        await _accountRepo.Received(1).AddAsync(Arg.Any<Account>());
    }
}
