using BankTransactionApp.Application.DTOs;

namespace BankTransactionApp.Application.Interfaces;

public interface ITransactionService
{
    Task<IEnumerable<TransactionResponseDto>> GetAllTransactionsAsync();
    Task<TransactionResponseDto> GetTransactionByIdAsync(int id);
    Task<IEnumerable<TransactionResponseDto>> GetTransactionsByAccountIdAsync(int accountId);
    Task<TransactionResponseDto> CreateTransactionAsync(CreateTransactionDto dto);
    Task DeleteTransactionAsync(int id);
}
