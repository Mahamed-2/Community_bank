using BankTransactionApp.Domain.Entities;
using BankTransactionApp.Domain.Interfaces;
using BankTransactionApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace BankTransactionApp.Infrastructure.Repositories;

public class TransactionRepository(AppDbContext context)
    : GenericRepository<Transaction>(context), ITransactionRepository
{
    public async Task<IEnumerable<Transaction>> GetByAccountIdAsync(int accountId)
        => await _context.Transactions
            .Where(t => t.AccountId == accountId)
            .OrderByDescending(t => t.TransactionDate)
            .ToListAsync();
}
