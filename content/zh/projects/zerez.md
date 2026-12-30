---
title: ZereZ
date: 2026-12-10
updatedAt: 2026-12-30
description: 和朋友分帳的 iPhone App。朋友還沒裝也能先算進來，誰付了哪一筆、最後誰該還誰，都記在同一本帳裡。
seoTitle: "ZereZ：和朋友分帳的 iPhone App"
seoDescription: "ZereZ 是多人分帳的 iPhone App。朋友還沒裝也能先算進來，支援四種分帳方式與 158 種幣別。這一頁說明它想解決的事，以及帳本、還款和外幣背後的設計決定。"
cover: /project-images/zerez-zh.webp
image: /project-images/zerez-zh.webp
alt: ZereZ 的 Logo 和「東京三日」群組的帳本畫面
ogImage:
  url: /project-images/zerez-zh.webp
tags: ['iOS', 'Swift', 'SwiftUI', 'Supabase', 'PostgreSQL', '分帳', '產品設計']
projectLinks:
  - label: App Store
    href: https://apps.apple.com/app/id6808397447
    icon: simple-icons:appstore
published: true

sitemap:
  images:
    - loc: /project-images/zerez-zh.webp
      title: ZereZ
      caption: ZereZ，和朋友分帳的 iPhone App
---

ZereZ 是給一群朋友用的分帳 App，只做 iPhone 版。誰付了哪一筆、最後誰該還誰，都記在同一本帳裡。它的標語是「從零開始，輕鬆結清」。

## 想解決的事

一群人出去玩，常常是一個人先墊錢。如果要等大家都裝好同一個 App 才能開始記，這本帳多半就記不起來了。

所以 ZereZ 讓先墊錢的人自己就能開始：輸入朋友的名字，就能把他算進來。他之後想加入，再接手自己的那一份，前面的帳都還在。

## 四個決定

### 帳記在席位上，席位可以換人

在 ZereZ 裡，每一筆帳都掛在群組的「席位」上，不直接掛在某個人的帳號上。

假設阿凱還沒裝 App。我輸入他的名字，群組裡就多一個阿凱的席位，今天的晚餐可以直接算他一份。之後他接受邀請，接手的就是這個席位。前面的每一筆都留在原處，不用重記，也不用搬。

![只輸入名字就把阿凱加進群組，先算他一份，等他想加入時再邀請他認領](/project-images/zerez/members.webp){width="300" style="width: 300px; margin-inline: auto"}

### 餘額不能直接改

每個人該收或該付多少，永遠從交易紀錄算出來，沒有地方可以直接改餘額。

記錯了可以更正，也可以作廢，但不能刪除。作廢的那一筆會留在帳本上，只是不再計入金額。誰新增、修改或作廢了哪一筆，在群組動態裡都看得到。

### 只記帳，不碰錢

記錄還款只會更新帳本，不會扣款或轉帳，實際怎麼付由朋友之間自己決定。也可以先還一部分，剩下的金額會繼續顯示。

![「款項」畫面列出阿凱和雅婷各要付給小安 210 元](/project-images/zerez/payments.webp){width="300" style="width: 300px; margin-inline: auto"}

### 外幣用群組的幣別結清

每個群組有一種結算幣別，記下第一筆帳之後就固定下來。在日本吃飯付了日圓，就照收據記日圓，再換算成台幣，原本的日圓金額也會一起保留。

App 會帶入參考匯率，也可以改成信用卡實際入帳的金額。

![新增一筆 9,600 日圓的居酒屋晚餐，換算成 2,016 元台幣](/project-images/zerez/add-expense.webp){width="300" style="width: 300px; margin-inline: auto"}

## 技術上值得說的

App 用 SwiftUI 寫，支援 iOS 17 以上。後端用 Supabase，資料存在 PostgreSQL。

### 除不盡的時候，加總也要一樣

金額一律存成最小單位的整數，例如 100 元存成 10000 分。三個人平分 100 元，結果是 33.34、33.33、33.33：多出來的一分照固定規則分給其中一人，加起來一定是 100 元。

### 沒收到回應，先別說失敗

記錄還款時，如果送出後斷線，伺服器其實可能已經記下了。這時候顯示「失敗」，使用者很可能會再記一次。

所以 App 會告訴使用者結果還不確定，並保留這次操作的識別碼。重試時帶同一個識別碼，伺服器認得就回傳原本的結果，不會多記一筆。

## 功能一覽

- **四種分帳方式**：依比例、調整額、實際金額或份數。
- **158 種幣別**：每筆支出都可以用當地的幣別記錄。
- **簡化債務**：用比較少的筆數結清，每個人該收或該付的總額不變。
- **收據照片**：每筆支出最多 3 張，上傳前會先去除照片裡的位置資訊。
- **Apple Pay 待記帳**：透過「捷徑」把付款先存在手機裡，確認後才記進帳本。
- **CSV 匯出**：把群組的帳匯出成對帳單。
- **三種介面語言**：繁體中文、英文、日文。

## 免費與 Pro

記帳、分帳、結算、統計、匯出和多幣別，免費方案都能用。免費方案可以建立 3 個進行中的群組，收據照片累計可上傳 20 張，也可能顯示廣告。ZereZ Pro 沒有這兩個上限，也沒有廣告。
