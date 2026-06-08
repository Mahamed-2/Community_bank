using BankTransactionApp.Domain.Entities;

namespace BankTransactionApp.Domain.Interfaces;

public interface ITransactionRepository : IGenericRepository<Transaction>
{
    Task<IEnumerable<Transaction>> GetByAccountIdAsync(int accountId);
}
