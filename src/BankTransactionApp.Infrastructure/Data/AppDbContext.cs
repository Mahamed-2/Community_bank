using BankTransactionApp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace BankTransactionApp.Infrastructure.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Transaction> Transactions => Set<Transaction>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Account configuration
        modelBuilder.Entity<Account>(entity =>
        {
            entity.HasKey(a => a.Id);
            entity.Property(a => a.AccountNumber)
                  .IsRequired()
                  .HasMaxLength(20);
            entity.HasIndex(a => a.AccountNumber)
                  .IsUnique();
            entity.Property(a => a.OwnerName)
                  .IsRequired()
                  .HasMaxLength(100);
            entity.Property(a => a.Balance)
                  .HasColumnType("decimal(18,2)");
        });

        // Transaction configuration — Fluent API for 1-to-many
        modelBuilder.Entity<Transaction>(entity =>
        {
            entity.HasKey(t => t.Id);
            entity.Property(t => t.Amount)
                  .HasColumnType("decimal(18,2)")
                  .IsRequired();
            entity.Property(t => t.TransactionDate)
                  .IsRequired();
            entity.Property(t => t.Description)
                  .HasMaxLength(255);

            // One Account has many Transactions
            entity.HasOne(t => t.Account)
                  .WithMany(a => a.Transactions)
                  .HasForeignKey(t => t.AccountId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
