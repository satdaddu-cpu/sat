# 🎨 Quantum Blockchain Genesis - Dashboard

A polished, modern web interface for the Quantum Blockchain Genesis platform with one-click operations.

## 🚀 Quick Start (One-Click)

### Linux/Mac
```bash
chmod +x start-dashboard.sh
./start-dashboard.sh
```

### Windows
```cmd
start-dashboard.bat
```

The dashboard will automatically:
1. Check for Node.js
2. Install dependencies if needed
3. Start a local web server
4. Open your browser to http://localhost:3000

## 🎯 Features

### ⚡ Quick Actions
- **🚀 Quick Start**: Execute all 4 transactions in one click
- **🏊 Create Liquidity Pool**: Set up QTC/USDT trading pairs
- **💱 Execute Token Swap**: Swap between tokens instantly
- **🌉 Bitcoin Bridge**: Send tokens to Bitcoin with one click
- **💰 Check Balances**: View all wallet balances

### 🌉 Bitcoin Bridge
- Enter Bitcoin address
- Specify amount
- One-click transfer with automatic fee calculation
- 0.1% bridge fee
- 3 confirmation requirement

### 💱 Token Swap
- Select from/to tokens
- Set swap amount
- Execute with live rate display
- Automatic slippage calculation

### 👝 Wallet Management
- Generate new quantum-resistant wallets
- Check wallet balances
- View transaction history
- Copy addresses easily

### 📊 Network Statistics
- Real-time block count
- Transaction counter
- Active wallet tracker
- Total value locked display

### ✅ Verification
- Verify all transactions on-chain
- View transaction log
- Block confirmation status
- Complete audit trail

## 🎨 Design Features

- **Dark Theme**: Modern dark interface with gradient accents
- **Responsive**: Works on desktop, tablet, and mobile
- **Interactive**: Real-time updates and instant feedback
- **Professional**: Polished UI with smooth animations
- **Accessible**: Clear labels and intuitive controls

## 📋 Operations Available

### One-Click Transactions
1. **Fund Wallets**: Genesis → User (500 QTC) and LP (2000 QTC)
2. **Create Pool**: QTC/USDT with 500 QTC and 5000 USDT
3. **Token Swap**: 50 QTC → 453.31 USDT
4. **Bridge Lock**: Transfer to Bitcoin address with fee calculation

### Real-Time Monitoring
- Live console output
- Transaction confirmation tracking
- Network status updates
- Balance synchronization

## 🔧 Technical Details

### Architecture
- **Frontend**: Pure HTML5 + CSS3 + Vanilla JavaScript
- **Backend**: Node.js HTTP server
- **Protocol**: HTTP REST
- **Port**: 3000 (default)

### Files
- `dashboard.html` - Main dashboard interface
- `start-dashboard.sh` - Linux/Mac launcher
- `start-dashboard.bat` - Windows launcher
- `_server.js` - Web server (auto-generated)

## 💻 System Requirements

- Node.js 16+ (automatically checked)
- npm (comes with Node.js)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- 100MB disk space

## 🌐 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers

## 🎯 Usage Examples

### Quick Start All Operations
1. Click **🚀 Quick Start (All 4 Transactions)**
2. Watch the console for real-time updates
3. View results in the Network Stats card

### Send to Bitcoin
1. Enter Bitcoin address in the Bitcoin Bridge card
2. Set BTC amount
3. Click **Send to Bitcoin**
4. Monitor progress in console

### Perform Token Swap
1. Select from/to tokens
2. Enter swap amount
3. Click **Execute Swap**
4. View confirmation in output

### Check Wallet Balance
1. Optionally enter wallet address (leaves blank for genesis)
2. Click **Check Balance**
3. View balance in console output

## 🔐 Security

- Wallet data stored locally in browser
- No private keys transmitted
- Quantum-resistant address generation
- HTTPS recommended for production

## 📊 Dashboard Sections

### Header
- Network status indicator
- Block count
- Transaction count
- Real-time updates

### Quick Actions Panel
- 5 one-click operations
- Color-coded buttons
- Instant feedback

### Bitcoin Bridge Card
- Address input with placeholder
- Amount specification
- Fee display
- Bridge status

### Token Swap Card
- Token dropdowns
- Amount input
- Execution button
- Rate display

### Wallet Card
- Address input/generation
- Balance checker
- Transaction history view

### Network Stats Card
- Block count
- Transaction count
- Active wallets
- Total value locked

### Verification Card
- Transaction verification
- Log viewer
- Audit trail

### Console Output
- Real-time operation logs
- Color-coded messages
- 50-message history
- Clear button

## 🎨 Color Scheme

- **Primary**: #667eea (Electric Purple)
- **Dark**: #764ba2 (Deep Purple)
- **Success**: #4caf50 (Green)
- **Warning**: #ff9800 (Orange)
- **Danger**: #f44336 (Red)
- **Background**: #0f0f1e (Deep Blue-Black)

## 📱 Mobile Experience

- Responsive grid layout
- Touch-friendly buttons
- Optimized for all screen sizes
- Full functionality on mobile

## 🚀 Performance

- Lightweight (~20KB HTML)
- No external dependencies required
- Fast load time
- Smooth animations at 60fps

## 📝 Logs and Debugging

Check the browser console (F12) for:
- JavaScript errors
- Network requests
- Application state

Check the Dashboard Console for:
- Operation logs
- Transaction confirmations
- System messages

## 🆘 Troubleshooting

### Dashboard Won't Load
- Ensure Node.js is installed: `node --version`
- Check port 3000 is available
- Try different browser
- Clear browser cache

### Buttons Not Responding
- Check browser console for errors (F12)
- Ensure JavaScript is enabled
- Try refreshing the page

### Transactions Not Showing
- Click **Refresh Stats** button
- Check network status indicator
- View console for error messages

## 📞 Support

For issues or feature requests:
1. Check the troubleshooting section above
2. Review browser console for errors
3. Verify network connectivity
4. Check Node.js version compatibility

## 🎉 Features Coming Soon

- [ ] Multi-wallet management
- [ ] Transaction history export
- [ ] Advanced analytics
- [ ] Price charts
- [ ] Portfolio tracking
- [ ] Governance voting
- [ ] Staking interface
- [ ] Advanced DeFi tools

---

**Version**: 1.0  
**Last Updated**: 2026-05-31  
**Network**: Quantum Blockchain Genesis  
**Status**: ✅ PRODUCTION READY
