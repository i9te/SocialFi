import { 
  useAccount, 
  useBalance, 
  useWriteContract, 
  useSendTransaction, 
  useWaitForTransactionReceipt,
  useConnect,
  useDisconnect
} from "wagmi";
import { parseEther } from "viem";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

// --- TOKEN CONFIGURATION ---
const ERC20_ABI = [ 
  {"constant":true,"inputs":[{"name":"_owner","type":"address"}],"name":"balanceOf","outputs":[{"name":"balance","type":"uint256"}],"type":"function"},
  {"constant":false,"inputs":[{"name":"_to","type":"address"},{"name":"_value","type":"uint256"}],"name":"transfer","outputs":[{"name":"","type":"bool"}],"type":"function"},
  {"constant":true,"inputs":[],"name":"symbol","outputs":[{"name":"","type":"string"}],"type":"function"}
];

const TOKENS_TO_DISPLAY = [
  {
    name: 'Somnia',
    symbol: 'SOMI',
    address: null, // Native currency
    abi: null,
  },
  {
    name: 'Bridged USDC',
    symbol: 'USDCe',
    address: '0x28BEc7E30E6faee657a03e19Bf1128AaD7632A00', // Corrected: Address is now a string
    abi: ERC20_ABI,
  },
];
// ---------------------------------

// A small component to display the balance of a single token
function TokenBalanceRow({ token }: { token: typeof TOKENS_TO_DISPLAY[0] }) {
  const { address } = useAccount();
  const { data: balance, isLoading } = useBalance({
    address,
    token: token.address as `0x${string}` | undefined,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-4"><Skeleton className="w-10 h-10 rounded-full" /><Skeleton className="h-5 w-20" /></div>
        <Skeleton className="h-6 w-28" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors rounded-lg">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold">{balance?.symbol.charAt(0)}</div>
        <div><p className="font-semibold">{balance?.symbol}</p></div>
      </div>
      <div className="text-right"><p className="font-semibold text-lg">{parseFloat(balance?.formatted || '0').toFixed(4)}</p></div>
    </div>
  );
}

// A functional component to handle wallet connection
function ConnectWallet() {
    const { connectors, connect } = useConnect();
    const { disconnect } = useDisconnect();
    const { address, isConnected } = useAccount();

    if (isConnected) {
        return (
            <div>
                <p className="text-sm text-center mb-2">Connected as {`${address?.slice(0, 6)}...${address?.slice(-4)}`}</p>
                <Button variant="outline" onClick={() => disconnect()}>Disconnect</Button>
            </div>
        );
    }

    return (
        <div>
            {connectors.map((connector) => (
                <Button key={connector.uid} onClick={() => connect({ connector })}>
                    Connect {connector.name}
                </Button>
            ))}
        </div>
    );
}


export default function Wallet() {
  const { address, isConnected } = useAccount();
  const [transferAmount, setTransferAmount] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [selectedTokenSymbol, setSelectedTokenSymbol] = useState(TOKENS_TO_DISPLAY[0].symbol);

  const { data: nativeHash, sendTransaction, isPending: isNativePending } = useSendTransaction();
  const { data: erc20Hash, writeContract, isPending: isErc20Pending } = useWriteContract();

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const tokenToSend = TOKENS_TO_DISPLAY.find(t => t.symbol === selectedTokenSymbol);
    if (!tokenToSend) return;

    const amountInWei = parseEther(transferAmount);

    if (tokenToSend.address === null) {
      sendTransaction({ to: transferTo as `0x${string}`, value: amountInWei });
    } else {
      writeContract({
        address: tokenToSend.address as `0x${string}`,
        abi: tokenToSend.abi!,
        functionName: 'transfer',
        args: [transferTo, amountInWei],
      });
    }
  };

  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ 
    hash: nativeHash || erc20Hash,
    onSuccess(data) {
      alert("Transfer successful!");
      setTransferAmount("");
      setTransferTo("");
    },
    onError(error) {
      alert(`Transaction failed: ${error.message}`);
    }
  });

  if (!isConnected) {
    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
            <p className="text-muted-foreground mb-6">Please connect your wallet to see your assets.</p>
            <ConnectWallet />
        </div>
    );
  }
  
  const isTransferLoading = isNativePending || isErc20Pending || isConfirming;

  return (
    <>
      <header className="sticky top-0 z-40 glass-effect border-b border-border">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-semibold text-foreground">My Wallet</h1>
          <div className="text-sm text-muted-foreground truncate max-w-xs" title={address}>{address}</div>
        </div>
      </header>
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader><CardTitle>My Assets</CardTitle></CardHeader>
            <CardContent className="divide-y">
              {TOKENS_TO_DISPLAY.map(token => (
                <TokenBalanceRow key={token.symbol} token={token} />
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Send Assets</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleTransfer} className="space-y-4">
                <div>
                  <Label htmlFor="token-select">Asset to Send</Label>
                  <Select value={selectedTokenSymbol} onValueChange={setSelectedTokenSymbol}>
                    <SelectTrigger id="token-select"><SelectValue placeholder="Select an asset" /></SelectTrigger>
                    <SelectContent>
                      {TOKENS_TO_DISPLAY.map(token => (
                        <SelectItem key={token.symbol} value={token.symbol}>{token.name} ({token.symbol})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="transfer-to">Recipient Address</Label>
                  <Input id="transfer-to" type="text" placeholder="0x..." value={transferTo} onChange={(e) => setTransferTo(e.target.value)} disabled={isTransferLoading}/>
                </div>
                <div>
                  <Label htmlFor="transfer-amount">Amount</Label>
                  <Input id="transfer-amount" type="number" placeholder="0.00" value={transferAmount} onChange={(e) => setTransferAmount(e.target.value)} disabled={isTransferLoading}/>
                </div>
                <Button type="submit" className="w-full" disabled={isTransferLoading}>
                  {isNativePending || isErc20Pending ? 'Awaiting Wallet Confirmation...' : isConfirming ? 'Transaction Processing...' : 'Send'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
