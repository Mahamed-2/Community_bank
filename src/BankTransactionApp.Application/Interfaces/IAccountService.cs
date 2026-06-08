using BankTransactionApp.Application.DTOs;

namespace BankTransactionApp.Application.Interfaces;

public interface IAccountService
{
    Task<IEnumerable<AccountResponseDto>> GetAllAccountsAsync();
    Task<AccountDetailResponseDto> GetAccountByIdAsync(int id);
    Task<AccountResponseDto> CreateAccountAsync(CreateAccountDto dto);
    Task<AccountResponseDto> UpdateAccountAsync(int id, UpdateAccountDto dto);
    Task DeleteAccountAsync(int id);
}
