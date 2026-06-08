using BankTransactionApp.Domain.Entities;

namespace BankTransactionApp.Domain.Interfaces;

public interface IAccountRepository : IGenericRepository<Account>
{
    Task<Account?> GetByAccountNumberAsync(string accountNumber);
    Task<Account?> GetWithTransactionsAsync(int id);
}
