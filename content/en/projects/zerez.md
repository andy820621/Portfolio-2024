---
title: ZereZ
date: 2026-12-10
updatedAt: 2026-12-30
description: An iPhone app for splitting bills with friends. Add people before they install it, and keep who paid and who owes whom in one ledger.
seoTitle: "ZereZ: an iPhone App for Splitting Bills"
seoDescription: "ZereZ is an iPhone app for splitting bills with friends, even before they install it. See the decisions behind its ledger, payments and currencies."
cover: /project-images/zerez-en.webp
image: /project-images/zerez-en.webp
alt: The ZereZ logo next to the ledger of a group called Tokyo Trip
ogImage:
  url: /project-images/zerez-en.webp
tags: ['iOS', 'Swift', 'SwiftUI', 'Supabase', 'PostgreSQL', 'Bill Splitting', 'Product Design']
projectLinks:
  - label: App Store
    href: https://apps.apple.com/app/id6808397447
    icon: simple-icons:appstore
published: true

sitemap:
  images:
    - loc: /project-images/zerez-en.webp
      title: ZereZ
      caption: ZereZ, an iPhone app for splitting bills with friends
---

ZereZ is a bill-splitting app for groups of friends, made only for iPhone. Who paid for what, and who owes whom in the end, all live in one ledger. Its tagline is "Start at zero. Settle with ease."

## The problem

When a group goes out, one person often pays first. If everyone has to install the same app before anything can be recorded, the tab rarely gets started.

So ZereZ lets that person start alone. Type a friend's name and they're in the split. If they join later, they take over their own share, with everything recorded so far still in place.

## Four decisions

### Expenses belong to a spot, and a spot can change hands

In ZereZ, every expense is attached to a spot in the group, not directly to someone's account.

Say Daniel hasn't installed the app. I type his name, the group gets a spot for Daniel, and tonight's dinner can include him right away. When he accepts an invitation later, that same spot becomes his. Every earlier expense stays where it was, with nothing to re-enter or move.

![Daniel is added to the group by name only, included in the split, and invited to claim his spot later](/project-images/zerez/en/members.webp){width="300" style="width: 300px; margin-inline: auto"}

### Balances can't be edited

What each person should receive or pay is always worked out from the recorded transactions. There is nowhere to change a balance by hand.

A mistake can be corrected or voided, but not deleted. A voided entry stays in the ledger and no longer counts toward the totals. The group's activity shows who added, edited or voided each entry.

### It keeps the books and never moves money

Recording a payment only updates the ledger. ZereZ doesn't charge or transfer anything, so friends pay each other however they like. Paying part of the amount works too, and the rest stays on the list.

![The Payments screen shows that Daniel and Yuna each owe Mia $210](/project-images/zerez/en/payments.webp){width="300" style="width: 300px; margin-inline: auto"}

### Spend in any currency, settle in one

Each group has one settlement currency, fixed once the first entry is recorded. Pay for dinner in Japan and you record the yen on the receipt, then convert it to the group's currency. The original yen amount is kept as well.

The app fills in a reference rate, and you can change it to the amount your card was actually charged.

![An izakaya dinner of 9,600 yen is added and converted to 2,016 New Taiwan dollars](/project-images/zerez/en/add-expense.webp){width="300" style="width: 300px; margin-inline: auto"}

## Technical notes

The app is written in SwiftUI and supports iOS 17 and later. The backend runs on Supabase, with the data in PostgreSQL.

### Uneven splits still add up

Amounts are stored as whole numbers in the smallest unit, so $100 is stored as 10,000 cents. Split $100 three ways and you get $33.34, $33.33 and $33.33. A fixed rule decides who takes the extra cent, and the total is always exactly $100.

### No response doesn't mean it failed

If the connection drops while a payment is being recorded, the server may already have saved it. Showing "failed" at that point invites people to record it twice.

Instead, the app says the result is unknown and keeps the ID of that request. A retry sends the same ID. If the server has seen it before, it returns the original result and adds nothing new.

## Features

- **Four ways to split**: by ratio, adjustment, exact amount or shares.
- **158 currencies**: record each expense in the currency you paid in.
- **Simplify debts**: settle up in fewer payments without changing what anyone owes or is owed overall.
- **Receipt photos**: up to 3 per expense, with location data removed before upload.
- **Pending Apple Pay expenses**: a Shortcuts automation saves the payment on your iPhone, and it enters the ledger only after you confirm it.
- **CSV export**: download a statement of the group's ledger.
- **Three interface languages**: Traditional Chinese, English and Japanese.

## Free and Pro

Recording, splitting, settling, statistics, export and multiple currencies are all in the free plan. It lets you create 3 active groups and upload 20 receipt photos in total, and it may show ads. ZereZ Pro removes both limits and the ads.
