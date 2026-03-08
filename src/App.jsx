import { useState } from 'react'
import './App.css'

const seedCustomers = [
  {
    id: 1,
    fullName: 'Nimal Perera',
    accountNumber: '100345678901',
    accountType: 'Savings',
    branch: 'Colombo Main',
    phone: '0771234567',
    email: 'nimal.perera@example.com',
    balance: 245000,
    kycVerified: true,
  },
  {
    id: 2,
    fullName: 'Kavindi Fernando',
    accountNumber: '200567890123',
    accountType: 'Current',
    branch: 'Kandy City',
    phone: '0719988776',
    email: 'kavindi.fernando@example.com',
    balance: 1185000,
    kycVerified: false,
  },
]

const emptyForm = {
  fullName: '',
  accountNumber: '',
  accountType: 'Savings',
  branch: '',
  phone: '',
  email: '',
  balance: '',
  kycVerified: false,
}

function App() {
  const [customers, setCustomers] = useState(seedCustomers)
  const [formData, setFormData] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const filteredCustomers = customers.filter((customer) => {
    const query = search.toLowerCase()
    return (
      customer.fullName.toLowerCase().includes(query) ||
      customer.accountNumber.includes(search) ||
      customer.branch.toLowerCase().includes(query)
    )
  })

  const totalBalance = customers.reduce((sum, customer) => sum + customer.balance, 0)
  const verifiedCount = customers.filter((customer) => customer.kycVerified).length

  function onFieldChange(event) {
    const { name, value, type, checked } = event.target
    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function validateForm() {
    if (!formData.fullName.trim()) return 'Customer name is required.'
    if (!/^\d{10,14}$/.test(formData.accountNumber)) {
      return 'Account number must be 10 to 14 digits.'
    }
    if (!formData.branch.trim()) return 'Branch name is required.'
    if (!/^\d{10}$/.test(formData.phone)) return 'Phone number must be exactly 10 digits.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return 'Please enter a valid email address.'

    const numericBalance = Number(formData.balance)
    if (Number.isNaN(numericBalance) || numericBalance < 0) {
      return 'Balance must be a valid non-negative amount.'
    }

    return ''
  }

  function onSubmit(event) {
    event.preventDefault()

    const error = validateForm()
    if (error) {
      setStatus(error)
      return
    }

    const payload = {
      fullName: formData.fullName.trim(),
      accountNumber: formData.accountNumber,
      accountType: formData.accountType,
      branch: formData.branch.trim(),
      phone: formData.phone,
      email: formData.email.trim(),
      balance: Number(formData.balance),
      kycVerified: formData.kycVerified,
    }

    if (editingId) {
      setCustomers((previous) =>
        previous.map((customer) =>
          customer.id === editingId ? { ...customer, ...payload } : customer,
        ),
      )
      setStatus('Customer record updated successfully.')
    } else {
      setCustomers((previous) => [...previous, { id: Date.now(), ...payload }])
      setStatus('New customer added successfully.')
    }

    setFormData(emptyForm)
    setEditingId(null)
  }

  function onEdit(customer) {
    setFormData({
      fullName: customer.fullName,
      accountNumber: customer.accountNumber,
      accountType: customer.accountType,
      branch: customer.branch,
      phone: customer.phone,
      email: customer.email,
      balance: String(customer.balance),
      kycVerified: customer.kycVerified,
    })
    setEditingId(customer.id)
    setStatus(`Editing customer ${customer.fullName}.`)
  }

  function onDelete(customerId) {
    setCustomers((previous) => previous.filter((customer) => customer.id !== customerId))
    if (editingId === customerId) {
      setFormData(emptyForm)
      setEditingId(null)
    }
    setStatus('Customer record removed.')
  }

  function onReset() {
    setFormData(emptyForm)
    setEditingId(null)
    setStatus('Form reset.')
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      maximumFractionDigits: 0,
    }).format(value)
  }

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Secure Internal Portal</p>
          <h1>Regional Bank Customer System</h1>
        </div>
        <div className="badge">Live Records: {customers.length}</div>
      </header>

      <section className="stats-grid" aria-label="Summary statistics">
        <article className="stat-card">
          <h2>Total Balance</h2>
          <p>{formatCurrency(totalBalance)}</p>
        </article>
        <article className="stat-card">
          <h2>KYC Verified</h2>
          <p>
            {verifiedCount} / {customers.length}
          </p>
        </article>
        <article className="stat-card">
          <h2>Account Types</h2>
          <p>Saving & Current</p>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel" aria-labelledby="customer-form-title">
          <h2 id="customer-form-title">Customer Data Entry</h2>

          <form onSubmit={onSubmit} className="form-grid">
            <label htmlFor="fullName">Customer Name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              value={formData.fullName}
              onChange={onFieldChange}
              placeholder="Ex: A. B. Silva"
            />

            <label htmlFor="accountNumber">Account Number</label>
            <input
              id="accountNumber"
              name="accountNumber"
              type="text"
              value={formData.accountNumber}
              onChange={onFieldChange}
              placeholder="10-14 digit account number"
            />

            <label htmlFor="accountType">Account Type</label>
            <select
              id="accountType"
              name="accountType"
              value={formData.accountType}
              onChange={onFieldChange}
            >
              <option value="Savings">Savings</option>
              <option value="Current">Current</option>
            </select>

            <label htmlFor="branch">Branch</label>
            <input
              id="branch"
              name="branch"
              type="text"
              value={formData.branch}
              onChange={onFieldChange}
              placeholder="Ex: Galle Branch"
            />

            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              type="text"
              value={formData.phone}
              onChange={onFieldChange}
              placeholder="10 digit mobile"
            />

            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={onFieldChange}
              placeholder="name@bankmail.com"
            />

            <label htmlFor="balance">Balance (LKR)</label>
            <input
              id="balance"
              name="balance"
              type="number"
              value={formData.balance}
              onChange={onFieldChange}
              placeholder="0"
              min="0"
            />

            <label className="checkbox-row" htmlFor="kycVerified">
              <input
                id="kycVerified"
                name="kycVerified"
                type="checkbox"
                checked={formData.kycVerified}
                onChange={onFieldChange}
              />
              KYC verification completed
            </label>

            <div className="button-row">
              <button type="submit">{editingId ? 'Update Customer' : 'Add Customer'}</button>
              <button type="button" className="secondary" onClick={onReset}>
                Clear
              </button>
            </div>
          </form>

          {status && <p className="status">{status}</p>}
        </article>

        <article className="panel" aria-labelledby="customer-list-title">
          <div className="panel-head">
            <h2 id="customer-list-title">Customer Records</h2>
            <input
              type="search"
              className="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, account, branch"
              aria-label="Search customers"
            />
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Account</th>
                  <th>Type</th>
                  <th>Branch</th>
                  <th>Balance</th>
                  <th>KYC</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty">
                      No customer found.
                    </td>
                  </tr>
                )}
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.fullName}</td>
                    <td>{customer.accountNumber}</td>
                    <td>{customer.accountType}</td>
                    <td>{customer.branch}</td>
                    <td>{formatCurrency(customer.balance)}</td>
                    <td>{customer.kycVerified ? 'Verified' : 'Pending'}</td>
                    <td className="actions">
                      <button type="button" className="small" onClick={() => onEdit(customer)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="small danger"
                        onClick={() => onDelete(customer.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </main>
  )
}

export default App
