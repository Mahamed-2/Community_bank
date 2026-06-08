using BankTransactionApp.Domain.Entities;
using BankTransactionApp.Domain.Interfaces;
using BankTransactionApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace BankTransactionApp.Infrastructure.Repositories;

public class AccountRepository(AppDbContext context)
    : GenericRepository<Account>(context), IAccountRepository
{
    public async Task<Account?> GetByAccountNumberAsync(string accountNumber)
        => await _context.Accounts
            .FirstOrDefaultAsync(a => a.AccountNumber == accountNumber);

    public async Task<Account?> GetWithTransactionsAsync(int id)
        => await _context.Accounts
            .Include(a => a.Transactions)
            .FirstOrDefaultAsync(a => a.Id == id);
}
