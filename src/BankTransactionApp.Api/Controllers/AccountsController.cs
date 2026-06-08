using BankTransactionApp.Application.DTOs;
using BankTransactionApp.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace BankTransactionApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AccountsController(IAccountService accountService) : ControllerBase
{
    private readonly IAccountService _accountService = accountService;

    /// <summary>Get all accounts</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<AccountResponseDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll()
    {
        var accounts = await _accountService.GetAllAccountsAsync();
        return Ok(accounts);
    }

    /// <summary>Get an account by ID (includes transactions)</summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(AccountDetailResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(int id)
    {
        var account = await _accountService.GetAccountByIdAsync(id);
        return Ok(account);
    }

    /// <summary>Create a new account</summary>
    [HttpPost]
    [ProducesResponseType(typeof(AccountResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Create([FromBody] CreateAccountDto dto)
    {
        var created = await _accountService.CreateAccountAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Update an account's owner name</summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(AccountResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAccountDto dto)
    {
        var updated = await _accountService.UpdateAccountAsync(id, dto);
        return Ok(updated);
    }

    /// <summary>Delete an account (and its transactions via cascade)</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id)
    {
        await _accountService.DeleteAccountAsync(id);
        return NoContent();
    }
}
