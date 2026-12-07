'use client';
import * as C from './creator';
import * as B from './brand';
import * as A from './admin';

/* ---------- where Back goes when a screen was opened directly (Flows panel, link, tab reset) ---------- */
export const PARENT = {
  map: 'home', scan: 'home', campaign: 'home', login: 'campaign', ig: 'campaign', checking: 'campaign', eligibility: 'campaign',
  rules: 'campaign', tasks: 'mine', review: 'mine', result: 'mine', views: 'mine', payout: 'mine', strike: 'mine',
  b_onboard: 'b_login', b_wait: 'b_login', b_create: 'b_home', b_qr: 'b_home', b_redeem: 'b_home', b_payouts: 'b_home',
};

/* ---------- registry: [id, label in Flows panel, component, isTab] ---------- */
export const ROLES = {
  creator: { label: 'Creator', start: 'home', tabs: ['home', 'mine', 'wallet', 'profile'], screens: [
    ['home', 'Explore', C.Home], ['map', 'Map', C.MapScreen], ['scan', 'Scan QR', C.Scan], ['campaign', 'Campaign', C.Campaign],
    ['login', 'Sign in', C.Login], ['ig', 'Instagram', C.IG], ['checking', 'Checking', C.Checking],
    ['eligibility', 'Eligibility', C.Eligibility], ['rules', 'Do’s & don’ts', C.Rules], ['tasks', 'Tasks', C.Tasks], ['review', 'Under review', C.Review],
    ['result', 'Result', C.Result], ['views', 'Reel views', C.Views], ['payout', 'Payout', C.Payout], ['strike', 'Strike', C.Strike],
    ['mine', 'Mine', C.Mine], ['wallet', 'Wallet', C.Wallet], ['profile', 'Profile', C.Profile],
  ] },
  brand: { label: 'Brand', start: 'b_login', tabs: ['b_home', 'b_subs', 'b_report', 'b_plan'], screens: [
    ['b_login', 'Sign in', B.BLogin], ['b_wait', 'Waitlist', B.BWait], ['b_onboard', 'Outlet setup', B.BOnboard], ['b_home', 'Dashboard', B.BHome], ['b_create', 'New campaign', B.BCreate],
    ['b_qr', 'Outlet QR', B.BQR], ['b_subs', 'Approve (swipe)', B.BSubs], ['b_redeem', 'Redeem', B.BRedeem], ['b_payouts', 'Reel payouts', B.BPayouts],
    ['b_report', 'Report', B.BReport], ['b_plan', 'Plan', B.BPlan],
  ] },
  admin: { label: 'Admin', start: 'a_home', tabs: ['a_home', 'a_queue', 'a_esc', 'a_pod', 'a_pay'], screens: [
    ['a_home', 'Area', A.AHome], ['a_queue', 'AI queue', A.AQueue], ['a_esc', 'Alerts', A.AEsc],
    ['a_pod', 'Creator pods', A.APod], ['a_pay', 'Payouts', A.APay],
  ] },
};
