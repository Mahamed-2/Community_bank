namespace BankTransactionApp.Domain.Entities;

public class Transaction
{
    public int Id { get; set; }
    public decimal Amount { get; set; }
    public DateTime TransactionDate { get; set; }
    public string Description { get; set; } = string.Empty;

    // Foreign key — many Transactions belong to one Account
    public int AccountId { get; set; }
    public Account Account { get; set; } = null!;
}
