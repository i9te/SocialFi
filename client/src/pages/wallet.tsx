import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import type { Transaction } from "@shared/schema";

// Mock current user - in real app this would come from auth context
const CURRENT_USER_ID = "current-user-id";

export default function Wallet() {
  const [transferAmount, setTransferAmount] = useState("");
  const [transferTo, setTransferTo] = useState("");

  // Get user transactions
  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ['/api/users', CURRENT_USER_ID, 'transactions'],
  });

  // Mock balance - in real app this would come from user data
  const balance = 1250;

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement transfer functionality
    console.log('Transfer:', { amount: transferAmount, to: transferTo });
  };

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-40 glass-effect border-b border-border">
        <div className="flex h-16 items-center gap-x-4 px-4 sm:gap-x-6 sm:px-6 lg:px-8">
          <div className="flex flex-1 items-center gap-x-4">
            <div className="lg:hidden gradient-bg w-8 h-8 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">I9</span>
            </div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="page-title">Wallet</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Balance Card */}
          <Card className="gradient-bg text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium">Total Balance</p>
                  <h2 className="text-3xl font-bold mt-1" data-testid="text-balance">{balance.toLocaleString()} I9T</h2>
                  <p className="text-white/70 text-sm mt-1">≈ ${(balance * 0.1).toFixed(2)} USD</p>
                </div>
                <div className="text-right">
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                    </svg>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mt-6">
                <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" data-testid="button-send">
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
                  </svg>
                  Send
                </Button>
                <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" data-testid="button-receive">
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  Receive
                </Button>
                <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" data-testid="button-swap">
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 0 0-3.7-3.7 48.678 48.678 0 0 0-7.324 0 4.006 4.006 0 0 0-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 0 0 3.7 3.7 48.656 48.656 0 0 0 7.324 0 4.006 4.006 0 0 0 3.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3 3-3" />
                  </svg>
                  Swap
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Transfer Form */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-transfer-title">Send Tokens</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleTransfer} className="space-y-4">
                  <div>
                    <Label htmlFor="transfer-to">Recipient Username</Label>
                    <Input
                      id="transfer-to"
                      type="text"
                      placeholder="@username"
                      value={transferTo}
                      onChange={(e) => setTransferTo(e.target.value)}
                      data-testid="input-transfer-to"
                    />
                  </div>
                  <div>
                    <Label htmlFor="transfer-amount">Amount (I9T)</Label>
                    <Input
                      id="transfer-amount"
                      type="number"
                      placeholder="0.00"
                      value={transferAmount}
                      onChange={(e) => setTransferAmount(e.target.value)}
                      min="0.01"
                      step="0.01"
                      data-testid="input-transfer-amount"
                    />
                  </div>
                  <Button type="submit" className="w-full gradient-bg text-white" data-testid="button-transfer-submit">
                    Send Tokens
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Token Stats */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-stats-title">Token Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between" data-testid="stat-total-earned">
                  <span className="text-muted-foreground">Total Earned</span>
                  <span className="font-semibold">2,450 I9T</span>
                </div>
                <div className="flex items-center justify-between" data-testid="stat-total-spent">
                  <span className="text-muted-foreground">Total Spent</span>
                  <span className="font-semibold">1,200 I9T</span>
                </div>
                <div className="flex items-center justify-between" data-testid="stat-rewards-earned">
                  <span className="text-muted-foreground">Rewards This Month</span>
                  <span className="font-semibold text-green-600">+340 I9T</span>
                </div>
                <div className="flex items-center justify-between" data-testid="stat-tips-received">
                  <span className="text-muted-foreground">Tips Received</span>
                  <span className="font-semibold text-purple-600">+120 I9T</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Transaction History */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-transaction-history-title">Transaction History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4" data-testid="transaction-list">
                {transactionsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="flex-1 space-y-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="h-6 w-20" />
                    </div>
                  ))
                ) : transactions && transactions.length > 0 ? (
                  transactions.slice(0, 10).map((transaction) => (
                    <div 
                      key={transaction.id} 
                      className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      data-testid={`transaction-${transaction.id}`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === 'earn' || transaction.type === 'reward' 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-red-100 text-red-600'
                      }`}>
                        {transaction.type === 'earn' || transaction.type === 'reward' ? (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground capitalize">
                          {transaction.type.replace('_', ' ')} - {transaction.description}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(transaction.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.type === 'earn' || transaction.type === 'reward'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          {transaction.type === 'earn' || transaction.type === 'reward' ? '+' : '-'}
                          {transaction.amount} I9T
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="text-muted-foreground mb-4">
                      <svg className="w-16 h-16 mx-auto mb-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No transactions yet</h3>
                    <p className="text-muted-foreground">Your transaction history will appear here</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
