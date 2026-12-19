//! Amounts are whole minor units (cents). Text always has two decimals: "12.05".

pub const MAX: u64 = 9007199254740991;

fn digits(n: u64) -> Vec<u8> {
    let mut out = if n >= 10 { digits(n / 10) } else { Vec::new() };
    out.push(48 + (n % 10) as u8);
    out
}

pub fn print(minor: u64) -> Option<Vec<u8>> {
    if minor > MAX {
        return None;
    }
    let mut out = digits(minor / 100);
    out.push(46);
    out.push(48 + (minor / 10 % 10) as u8);
    out.push(48 + (minor % 10) as u8);
    Some(out)
}

// phase: 0 nothing yet, 1 whole digits, 2 after the dot, 3 one decimal, 4 two decimals.
pub fn parse(text: &[u8]) -> Option<u64> {
    let mut phase = 0u8;
    let mut value = 0u64;
    for &b in text {
        if b == 46 {
            if phase != 1 {
                return None;
            }
            phase = 2;
        } else {
            if b < 48 || b > 57 || phase == 4 {
                return None;
            }
            value = value * 10 + (b - 48) as u64;
            if value > MAX {
                return None;
            }
            phase = if phase < 2 { 1 } else { phase + 1 };
        }
    }
    if phase == 4 { Some(value) } else { None }
}
