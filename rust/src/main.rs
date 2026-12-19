// The same work as js/bench.mjs. rattle/bench/src/main.rt is this file with its two crates named.
use std::time::Instant;
use trial::{ledger, money};

const REPS: usize = 21;

fn next(seed: &mut u64, k: u64) -> u64 {
    *seed = (*seed * 48271) % 2147483647;
    *seed % k
}

fn money_work() -> u64 {
    let mut seed = 42u64;
    let mut sum = 0u64;
    for _ in 0..200000 {
        let text = money::print(next(&mut seed, 1000000000)).unwrap();
        sum += money::parse(&text).unwrap();
    }
    sum
}

fn ledger_work() -> u64 {
    let mut seed = 42u64;
    let mut sum = 0u64;
    for _ in 0..100000 {
        let mut p = ledger::Payment::new(10000);
        for _ in 0..8 {
            if p.refund(next(&mut seed, 4000)) {
                sum += 1;
            }
        }
        p.mark_failed(next(&mut seed, 8) as usize);
        p.refund(next(&mut seed, 4000));
        sum += p.left();
    }
    sum
}

fn measure(name: &str, work: fn() -> u64) {
    let warm = Instant::now();
    let mut sum = work();
    while warm.elapsed().as_secs_f64() < 1.0 {
        sum = work();
    }
    let mut times: Vec<f64> = Vec::new();
    for _ in 0..REPS {
        let start = Instant::now();
        sum = work();
        times.push(start.elapsed().as_secs_f64() * 1000.0);
    }
    for i in 1..times.len() {
        let mut j = i;
        while j > 0 && times[j - 1] > times[j] {
            times.swap(j - 1, j);
            j -= 1;
        }
    }
    println!("RESULT lang=rust task={} min_ms={:.3} median_ms={:.3} checksum={}", name, times[0], times[REPS / 2], sum);
}

fn main() {
    measure("money", money_work);
    measure("ledger", ledger_work);
}
