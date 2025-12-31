import { supabase } from './client';

export interface TransactionFilters {
    type?: 'EARN' | 'REDEEM';
    category?: 'GENERAL' | 'COSMETIC' | 'HYGIENE';
    start_date?: string;
    end_date?: string;
}

/**
 * Get wallet for a user
 */
export async function getWallet(userId: string) {
    const { data, error } = await supabase
        .from('wallets')
        .select(`
            *,
            user:users(id, name, mobile, current_tier, lifetime_spend)
        `)
        .eq('user_id', userId)
        .single();

    if (error) {
        console.error('Error fetching wallet:', error);
        throw error;
    }

    return data;
}

/**
 * Get wallet by tenant and user
 */
export async function getWalletByTenantUser(tenantId: string, userId: string) {
    const { data, error } = await supabase
        .from('wallets')
        .select(`
            *,
            user:users(id, name, mobile, current_tier, lifetime_spend)
        `)
        .eq('tenant_id', tenantId)
        .eq('user_id', userId)
        .single();

    if (error) {
        console.error('Error fetching wallet:', error);
        throw error;
    }

    return data;
}

/**
 * Get transaction history for a wallet
 */
export async function getTransactions(walletId: string, filters?: TransactionFilters) {
    let query = supabase
        .from('transactions')
        .select('*')
        .eq('wallet_id', walletId)
        .order('date', { ascending: false });

    if (filters?.type) {
        query = query.eq('type', filters.type);
    }

    if (filters?.category) {
        query = query.eq('category', filters.category);
    }

    if (filters?.start_date) {
        query = query.gte('date', filters.start_date);
    }

    if (filters?.end_date) {
        query = query.lte('date', filters.end_date);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching transactions:', error);
        throw error;
    }

    return data;
}

/**
 * Calculate points to earn based on amount and category
 */
function calculatePoints(amount: number, category: 'GENERAL' | 'COSMETIC' | 'HYGIENE'): number {
    const pointsRate = {
        GENERAL: 0.05,    // 5% cashback
        COSMETIC: 0.05,   // 5% cashback
        HYGIENE: 0.05,    // 5% cashback
    };

    return Math.floor(amount * pointsRate[category]);
}

/**
 * Calculate user tier based on lifetime spend
 */
function calculateTier(lifetimeSpend: number): 'MEMBER' | 'GOLD' | 'PLATINUM' {
    if (lifetimeSpend >= 100000) return 'PLATINUM';
    if (lifetimeSpend >= 50000) return 'GOLD';
    return 'MEMBER';
}

/**
 * Earn loyalty points from a payment
 */
export async function earnPoints(
    walletId: string,
    userId: string,
    tenantId: string,
    amountPaid: number,
    category: 'GENERAL' | 'COSMETIC' | 'HYGIENE',
    description: string
) {
    const pointsEarned = calculatePoints(amountPaid, category);

    // Get current wallet and user
    const wallet = await getWallet(userId);
    const newBalance = wallet.balance + pointsEarned;

    // Create transaction record
    const { data: transaction, error: transactionError } = await supabase
        .from('transactions')
        .insert([{
            tenant_id: tenantId,
            wallet_id: walletId,
            amount_paid: amountPaid,
            points_earned: pointsEarned,
            category,
            type: 'EARN',
            description,
        }])
        .select()
        .single();

    if (transactionError) {
        console.error('Error creating transaction:', transactionError);
        throw transactionError;
    }

    // Update wallet balance
    const { error: walletError } = await supabase
        .from('wallets')
        .update({
            balance: newBalance,
            last_transaction_at: new Date().toISOString(),
        })
        .eq('id', walletId);

    if (walletError) {
        console.error('Error updating wallet:', walletError);
        throw walletError;
    }

    // Update user lifetime spend and tier
    const newLifetimeSpend = (wallet.user.lifetime_spend || 0) + amountPaid;
    const newTier = calculateTier(newLifetimeSpend);

    const { error: userError } = await supabase
        .from('users')
        .update({
            lifetime_spend: newLifetimeSpend,
            current_tier: newTier,
            last_visit: new Date().toISOString(),
        })
        .eq('id', userId);

    if (userError) {
        console.error('Error updating user:', userError);
        // Don't throw, transaction is already recorded
    }

    return {
        transaction,
        pointsEarned,
        newBalance,
        newTier,
    };
}

/**
 * Redeem loyalty points
 */
export async function redeemPoints(
    walletId: string,
    tenantId: string,
    pointsToRedeem: number,
    description: string
) {
    // Get current wallet
    const { data: wallet, error: walletError } = await supabase
        .from('wallets')
        .select('balance')
        .eq('id', walletId)
        .single();

    if (walletError) {
        console.error('Error fetching wallet:', walletError);
        throw walletError;
    }

    if (wallet.balance < pointsToRedeem) {
        throw new Error('Insufficient balance');
    }

    const newBalance = wallet.balance - pointsToRedeem;

    // Create transaction record
    const { data: transaction, error: transactionError } = await supabase
        .from('transactions')
        .insert([{
            tenant_id: tenantId,
            wallet_id: walletId,
            amount_paid: 0,
            points_earned: -pointsToRedeem, // Negative for redemption
            type: 'REDEEM',
            description,
        }])
        .select()
        .single();

    if (transactionError) {
        console.error('Error creating redemption transaction:', transactionError);
        throw transactionError;
    }

    // Update wallet balance
    const { error: updateError } = await supabase
        .from('wallets')
        .update({
            balance: newBalance,
            last_transaction_at: new Date().toISOString(),
        })
        .eq('id', walletId);

    if (updateError) {
        console.error('Error updating wallet:', updateError);
        throw updateError;
    }

    return {
        transaction,
        pointsRedeemed: pointsToRedeem,
        newBalance,
    };
}

/**
 * Get loyalty summary for a tenant
 */
export async function getLoyaltySummary(tenantId: string) {
    // Get all wallets with user info
    const { data: wallets, error } = await supabase
        .from('wallets')
        .select(`
            *,
            user:users(id, name, mobile, current_tier, lifetime_spend)
        `)
        .eq('tenant_id', tenantId)
        .order('balance', { ascending: false });

    if (error) {
        console.error('Error fetching loyalty summary:', error);
        throw error;
    }

    // Calculate summary stats
    const totalBalance = wallets.reduce((sum, w) => sum + (w.balance || 0), 0);
    const membersByTier = {
        MEMBER: wallets.filter(w => w.user.current_tier === 'MEMBER').length,
        GOLD: wallets.filter(w => w.user.current_tier === 'GOLD').length,
        PLATINUM: wallets.filter(w => w.user.current_tier === 'PLATINUM').length,
    };

    return {
        wallets,
        totalBalance,
        membersByTier,
        totalMembers: wallets.length,
    };
}
