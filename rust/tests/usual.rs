// The same cases as js/test.mjs.
use trial::{ledger::Payment, money::{parse, print}};

#[test]
fn prints() {
    assert_eq!(print(0).unwrap(), b"0.00");
    assert_eq!(print(50).unwrap(), b"0.50");
    assert_eq!(print(1205).unwrap(), b"12.05");
    assert_eq!(print(500000).unwrap(), b"5000.00");
}
#[test]
fn parses() {
    assert_eq!(parse(b"12.05"), Some(1205));
    assert_eq!(parse(b"0.50"), Some(50));
    for bad in ["", "abc", "12", "12.", ".50", "-1.00", "1.2.3"] {
        assert_eq!(parse(bad.as_bytes()), None);
    }
}
#[test]
fn there_and_back() {
    for n in [0, 1, 99, 100, 1999, 123456] {
        assert_eq!(parse(&print(n).unwrap()), Some(n));
    }
}
#[test]
fn part_refund_then_the_rest() {
    let mut p = Payment::new(10000);
    assert!(p.refund(3000));
    assert_eq!(p.left(), 7000);
    assert!(p.refund(7000));
    assert_eq!(p.left(), 0);
}
#[test]
fn refuses_too_much_and_nothing() {
    let mut p = Payment::new(10000);
    assert!(!p.refund(10001));
    assert!(!p.refund(0));
    assert_eq!(p.left(), 10000);
}
#[test]
fn a_failed_refund_gives_the_money_back() {
    let mut p = Payment::new(10000);
    p.refund(4000);
    p.mark_failed(0);
    assert_eq!(p.left(), 10000);
}
