namespace BankTransactionApp.Domain.Entities;

public class Account
{
    public int Id { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public string OwnerName { get; set; } = string.Empty;
    public decimal Balance { get; set; }

    // Navigation property — one Account has many Transactions
    public ICollection<Transaction> Transactions { get; set; } = [];
}
