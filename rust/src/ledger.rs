//! One payment and the refunds made against it. A failed refund gives its amount back.

#[derive(Clone, Copy)]
pub struct Refund {
    pub amount: u64,
    pub failed: bool,
}

pub struct Payment {
    paid: u64,
    refunds: Vec<Refund>,
}

impl Payment {
    pub fn new(paid: u64) -> Payment {
        Payment { paid, refunds: Vec::new() }
    }

    pub fn left(&self) -> u64 {
        let mut sum = 0;
        for &r in &self.refunds {
            if !r.failed {
                sum += r.amount;
            }
        }
        self.paid - sum
    }

    pub fn refund(&mut self, amount: u64) -> bool {
        if amount < 1 || amount > self.left() {
            return false;
        }
        self.refunds.push(Refund { amount, failed: false });
        true
    }

    pub fn mark_failed(&mut self, i: usize) {
        if i < self.refunds.len() {
            let amount = self.refunds[i].amount;
            self.refunds[i] = Refund { amount, failed: true };
        }
    }
}
