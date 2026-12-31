// Opening tip, the same scoring as Poker God's hand strength meter.
export function strength(card1, card2, position, stack, preflopBet) {
const RV = {'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'T':10,'J':11,'Q':12,'K':13,'A':14};
          const r1 = RV[card1.rank]||0, r2 = RV[card2.rank]||0;
          const hi = Math.max(r1,r2), lo = Math.min(r1,r2);
          const isPair = r1===r2, isSuited = card1.suit===card2.suit, gap = hi-lo;

          // Base scores calibrated to position-based opening ranges:
          // Early (UTG): TT+, AK, AQ only
          // Middle: 77+, AK-AJ, KQs, suited T+
          // Late: 22+, Ax-suited, A7o+, suited connectors, offsuit broadways
          let base;
          if (isPair) {
            // TT+ = UTG range. 99 and below drop sharply — need position.
            if (hi===14) base=10;
            else if (hi===13) base=10;
            else if (hi===12) base=9.5;
            else if (hi===11) base=9.0;
            else if (hi===10) base=8.0;
            else if (hi===9)  base=4.0;  // 99: needs MP+ to be playable
            else if (hi===8)  base=3.0;  // 88: CO+ only
            else if (hi===7)  base=2.5;  // 77: CO+
            else if (hi===6)  base=2.0;  // 66: BTN/CO
            else if (hi===5)  base=1.5;  // 55: BTN only
            else              base=0.8;  // 44-22: set-mining, BTN steal only
          } else if (hi===14) {
            // Ace hands: offsuit gap matters a lot
            if (lo===13)      base=isSuited?9.5:9.0;  // AK: any position
            else if (lo===12) base=isSuited?8.5:7.5;  // AQ: any position
            else if (lo===11) base=isSuited?6.5:4.0;  // AJs fine, AJo needs CO+
            else if (lo===10) base=isSuited?5.5:3.0;  // ATs ok, ATo marginal
            else if (lo>=7)   base=isSuited?3.5:1.5;  // A7-A9s: late only, offsuit borderline
            else              base=isSuited?2.0:0.5;  // A2-A6: suited for flush value, offsuit trash
          } else if (hi===13) {
            if (lo===12)      base=isSuited?7.0:5.5;  // KQs strong, KQo needs MP+
            else if (lo===11) base=isSuited?5.5:3.5;  // KJs CO+, KJo late only
            else if (lo===10) base=isSuited?4.5:2.5;  // KTs BTN+, KTo speculative
            else if (lo>=7)   base=isSuited?2.5:0.5;  // K7-K9s: BTN steal, offsuit trash
            else              base=isSuited?1.8:0.3;  // K2-K6: barely viable suited
          } else if (hi===12) {
            if (lo===11)      base=isSuited?6.0:4.0;  // QJs strong, QJo CO+
            else if (lo===10) base=isSuited?5.0:2.5;  // QTs solid, QTo marginal
            else if (lo===9)  base=isSuited?3.5:1.5;  // Q9s late, Q9o fold most spots
            else              base=isSuited?1.8:0.4;  // Q8 and below: mostly trash
          } else if (hi===11) {
            if (lo===10)      base=isSuited?5.5:3.5;  // JTs good, JTo CO+
            else if (lo===9)  base=isSuited?4.5:2.0;  // J9s late, J9o marginal
            else if (lo===8)  base=isSuited?3.5:1.5;  // J8s BTN+, offsuit fold
            else              base=isSuited?1.8:0.4;  // J2-J7: suited only at BTN
          } else {
            // T and below: suited connectors have implied odds value; offsuit = fold most spots
            if (gap===1)      base=isSuited?3.5:1.5;  // T9s/98s/87s... solid BTN opens
            else if (gap===2) base=isSuited?2.5:1.0;  // one-gapper suited: BTN/CO
            else if (gap===3) base=isSuited?2.0:0.8;  // two-gapper: BTN steal only
            else              base=isSuited?1.0:0.2;  // disconnected: near-fold always
          }

          // Position modifiers — anchored to the xlsx ranges:
          // Early = UTG (TT+, AK/AQ only), Late = BTN (22+, wide suited)
          const POS_MOD = {BTN:1.5, CO:0.7, HJ:0.2, MP:-0.5, UTG:-1.5, SB:-1.2, BB:-0.5};
          const posMod  = position ? (POS_MOD[position]||0) : 0;
          const rawScore = base + posMod;

          // Preflop call cost penalty — facing a raise makes weak hands sharply worse
          // Default stack = 200 (our cash game). Strong raise ~20 (10%), premium ~40 (20%)
          const stackN  = parseFloat(stack) || 200;
          const betN    = parseFloat(preflopBet) || 0;
          const callPct = betN / stackN;
          // Penalty scales with call% × hand weakness; monsters barely affected
          const betPenalty = callPct > 0 ? callPct * Math.max(0, 9 - rawScore) * 0.5 : 0;

          const score = Math.max(0, Math.min(10, rawScore - betPenalty));

            return score >= 9 ? ['Monster', 5] : score >= 7 ? ['Premium', 4] : score >= 5 ? ['Strong', 3] : score >= 3 ? ['Playable', 2] : score >= 2 ? ['Speculative', 1] : ['Fold territory', 0];
}
