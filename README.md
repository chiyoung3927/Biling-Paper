# Biling-Paper: Side-by-Side Academic Paper Translator for Non-english Scholars

[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-1B2A4A?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Zero API](https://img.shields.io/badge/API%20Key-None%20(100%25%20Local)-2563EB)](#how-it-works)
[![Changelog](https://img.shields.io/badge/Changelog-v1.0.0-0F766E)](./CHANGELOG.md)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-0F172A.svg)](./LICENSE)

**Language:** [🇰🇷 한국어](#한국어) · [🇺🇸 English](#english)

> **비영어권 초기 연구자·대학원생을 위한 무료 논문 병렬 번역 뷰어**  
> 별도의 API 키나 유료 구독 없이 크롬 내장 Google 번역만으로 영어 학술 논문의 **원문과 번역문을 문단·문장 단위로 나란히** 읽고 호버로 대조할 수 있습니다. (100% 브라우저 로컬 동작)
>
> **Built for non-english researchers & graduate students.**  
> Read English academic paper web pages **side-by-side** with your native language using Chrome's built-in Google Translate — **no API key, no subscription, 100% local in your browser.**

## 🎬 Demo Video / 시연 영상

> 📹 **시연 영상 준비 중 / Demo Video Coming Soon**  
> YouTube 시연 영상이 곧 업데이트됩니다. (병렬 모드 활성화 → Google 번역 실행 → 문장 호버·클릭 고정 대조 시연)

<!-- YouTube 업로드 후 아래 주석을 해제하고 <YOUTUBE_VIDEO_ID>만 교체하세요!
[![Biling-Paper Demo Video](https://img.youtube.com/vi/<watch?v=ltW9J7o6Gm4&list=PLUb2_xNy73fk&index=1>/maxresdefault.jpg)](https://youtu.be/<YOUTUBE_VIDEO_ID>)

▶️ [YouTube에서 시연 영상 보기 / Watch on YouTube](https://youtu.be/<YOUTUBE_VIDEO_ID>)
-->

---

<a id="한국어"></a>
## 🇰🇷 한국어 안내

### 소개
**Biling-Paper**는 비영어권 초기 연구자와 대학원생이 영어 학술 논문 웹페이지를 읽을 때, 별도의 번역 API 키나 유료 서비스 없이 **크롬 내장 페이지 번역(또는 Google 번역 확장 프로그램)**만으로 **원문과 번역문을 문단·문장 단위로 나란히 대조**할 수 있는 경량 Chrome 확장 프로그램(Manifest V3)입니다.

- **100% 브라우저 로컬 동작**: 외부 서버 전송이나 데이터 수집 없음 (`activeTab`, `scripting`, `storage` 최소 권한만 사용)
- **빌드 도구 없음**: 순수 HTML/CSS/Vanilla JS로 구성되어 바로 로드 가능
- **다국어 지원**: 한국어뿐 아니라 Google 번역이 지원하는 모든 언어로 동작

### 주요 기능
- **원문·번역 2단 병렬 대조**: 원문(`.bi-orig`)은 `translate="no"`로 잠그고 복제본(`.bi-trans`)만 번역되게 하여 문단 단위로 정확히 맞물립니다.
- **문장 단위 양방향 호버 연동 & 클릭 고정**:
  - 번역 문장에 마우스를 올리면 대응하는 영어 원문 문장이 함께 하이라이트되고 원문 대비(`opacity: 0.8 → 1.0`)가 선명해집니다(역방향 동일).
  - 문장을 클릭하면 하이라이트가 고정되며, 재클릭 또는 `Esc`로 해제됩니다(링크 클릭·텍스트 드래그 복사 비간섭).
- **주요 학술 플랫폼 최적화**:
  - **arXiv HTML / ar5iv, ScienceDirect, Springer Nature, Wiley, Taylor & Francis, SAGE, PubMed Central, JSTOR, Oxford/Cambridge Academic** 등 지원
  - 수식(`MathML`, `MathJax`, `KaTeX`), 코드(`code`, `pre`), 참고문헌 인용 링크(`[1]` 등)를 번역기에서 보호
  - ScienceDirect의 `div` 본문 문단, 긴 인용 링크 오버플로우, 좌·우 고정 목차/사이드바 겹침 자동 대응
  - 스크롤 시 지연 로딩되는 동적 섹션도 스마트 `MutationObserver`로 자동 변환
- **가독성 최적화**: 번역 칼럼에 **Noto Sans KR** 우선 폰트 스택과 어절 단위 줄바꿈(`word-break: keep-all`) 적용, 창 너비 `900px` 이하에서 자동 상하 대조 전환
- **완벽한 원복 (Clean Restore)**: 병렬 보기를 끄면 추가된 DOM·스타일·임시 `<span>`·숨긴 사이드바를 모두 제거하고 원래 페이지로 100% 복구

### 설치 방법 (Chrome 확장 프로그램 + Google 번역 함께 준비)
**Biling-Paper**는 외부 API 대신 **크롬의 Google 번역과 함께 동작**합니다.

#### 1단계. Biling-Paper 확장 프로그램 적용
1. [Releases](https://github.com/chiyoung3927/Biling-Paper/releases)에서 최신 `ZIP`을 내려받아 압축을 풀거나, 이 저장소를 `git clone`합니다.
2. 크롬 주소창에 `chrome://extensions`를 입력해 확장 프로그램 관리 페이지를 엽니다.
3. 우측 상단의 **개발자 모드(Developer mode)** 스위치를 켭니다.
4. 좌측 상단의 **압축해제된 확장 프로그램을 로드합니다(Load unpacked)**를 클릭하고 `manifest.json`이 있는 폴더를 선택합니다.
5. (권장) 툴바 우측 퍼즐 아이콘(🧩)에서 **Biling-Paper**를 고정(Pin)해 둡니다.

#### 2단계. Google 번역 준비 (둘 중 하나 선택)
- **방법 A — 크롬 내장 Google 번역 (별도 설치 불필요, 추천)**: 페이지 빈 곳 **우클릭 → `한국어로 번역`** (또는 주소창 번역 아이콘)
  - ⚠️ 크롬에서 영어 학술 사이트에 **"이 사이트 항상 번역"**이 켜져 있으면 원문이 먼저 번역되어 중단됩니다. **"항상 번역"은 꺼 두세요.**
- **방법 B — Google Translate 공식 크롬 확장 프로그램 함께 설치**: [Chrome Web Store — Google 번역](https://chromewebstore.google.com/detail/google-translate/aapbdbdomjkkjkaonfhkkikfgjllcleb)을 추가 설치해 함께 사용합니다.

### 올바른 사용 순서
반드시 **① Biling-Paper 켜기 → ② Google 번역 실행** 순서로 사용하세요!
1. **① 병렬 모드 켜기**: 영어 원문 페이지에서 아이콘 클릭 또는 단축키 **`Alt+Shift+P`** (macOS: **`Option+Shift+P`**)
2. **② Google 번역 실행**: 페이지 우클릭 → **한국어로 번역** (또는 Google 번역 확장 아이콘 → **이 페이지 번역**)
3. **③ 대조 읽기 & 원복**: 문장 호버/클릭 고정으로 대조한 뒤, 단축키를 다시 누르면 원본으로 깔끔하게 복구됩니다.

### 팝업 설정
| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| **배치 방식** | 좌우 병렬 | 좌우 병렬(Side-by-Side) ↔ 상하 대조(Stacked) 실시간 전환 |
| **좌우 비율** | `50:50` | 원문·번역 폭 비율 `40:60` ~ `60:40` 실시간 조절 |
| **사이드바 숨기기 및 본문 폭 확장** | ON | 좌·우 목차/추천 사이드바 숨김 및 본문 폭 최대 `min(1400px, 92vw)` 확장 |
| **참고문헌(References) 섹션 제외** | ON | 참고문헌 분할 제외 (본문 번역 유지 상태에서 실시간 전환 가능) |
| **문장 호버 연동 & 클릭 고정** | ON | 번역문↔원문 문장 양방향 하이라이트 및 클릭 고정 |

> **Tip (Noto Sans KR)**: PC에 무료 폰트 [Noto Sans KR](https://fonts.google.com/noto/specimen/Noto+Sans+KR)이 설치되어 있으면 외부 요청 없이 번역문에 자동 적용됩니다.

### 패치노트 & 이용자 피드백 (한국어)
- 📋 **패치노트**: [CHANGELOG.md](./CHANGELOG.md)
- 📰 **깨지는 학술 사이트 제보**: [학술 사이트 제보하기](https://github.com/chiyoung3927/Biling-Paper/issues/new?template=broken-journal-site.yml)
- 🐛 **버그 제보**: [버그 리포트 작성](https://github.com/chiyoung3927/Biling-Paper/issues/new?template=bug-report.yml)
- 💡 **기능 제안**: [기능 아이디어 남기기](https://github.com/chiyoung3927/Biling-Paper/issues/new?template=feature-request.yml)
- 💬 **자유 피드백 & 질문**: [GitHub Discussions](https://github.com/chiyoung3927/Biling-Paper/discussions)

---

<a id="english"></a>
## 🇺🇸 English Guide

### Overview
**Biling-Paper** is a lightweight Chrome Extension (Manifest V3) designed for **non-native early-career researchers and graduate students**. It transforms English academic paper web pages into a **side-by-side (or stacked) bilingual layout** that works seamlessly with **Chrome's built-in Google Translate** (or the official Google Translate extension) — requiring **zero translation API keys, zero external servers, and zero build tools**.

### Key Features
- **Paragraph-Level Side-by-Side Layout**: Wraps article blocks into CSS Grid pairs — locking the original text (`.bi-orig`, `translate="no"`) while leaving the duplicate (`.bi-trans`) translatable by Chrome.
- **Bidirectional Sentence Hover Sync & Click-to-Pin**:
  - Hovering any translated sentence highlights the exact corresponding original sentence (and vice versa) while boosting original contrast (`opacity: 0.8 → 1.0`).
  - Academic-aware sentence segmentation respects `et al.`, `Fig.`, `Eq.`, `e.g.`, `p < 0.05`, numbered headings (`1. Introduction`), and inline math/citations.
  - Click a sentence to pin the highlight; click again or press `Esc` to unpin (never interferes with links or text selection).
- **Optimized for Academic Platforms**:
  - Supports **arXiv HTML / ar5iv, ScienceDirect, Springer Nature, Wiley, Taylor & Francis, SAGE, PubMed Central, JSTOR, Oxford/Cambridge Academic**, and more.
  - Protects math (`MathML`, `MathJax`, `KaTeX`), code (`code`, `pre`), and citation links (`[1]`, etc.) from translation corruption.
  - Automatically handles ScienceDirect `div`-based paragraphs, overflowing `white-space: nowrap` citation links, flanking sticky sidebars, and lazy-loaded sections via a smart `MutationObserver`.
- **Clean Restore & Safety Guard**:
  - Toggling OFF cleanly restores the exact original DOM, attributes (`translate`, `class`), sidebars, and removes injected CSS with zero leaks.
  - Automatically detects already-translated pages (`html.translated-ltr` / `<font>` wrappers) and shows a clear warning toast.

### Installation (Chrome Extension + Google Translate)
Because Biling-Paper runs **100% locally without a translation API**, it works together with Chrome's Google Translate:

#### Step 1. Load Biling-Paper in Chrome
1. Download & unzip the latest release from [Releases](https://github.com/chiyoung3927/Biling-Paper/releases) (or clone this repo).
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the folder containing `manifest.json`.
5. Pin **Biling-Paper** from the Extensions toolbar menu (🧩) for quick access.

#### Step 2. Pair with Google Translate (Choose One)
- **Option A — Chrome Built-in Translate (Recommended, no extra install)**: Right-click anywhere on the page → **Translate to [Your Language]** (or click the Translate icon in the address bar).
  - ⚠️ Make sure **"Always translate this site"** is turned **OFF** for English journal sites so the page stays in English until you activate Biling-Paper.
- **Option B — Official Google Translate Extension**: Install [Google Translate from the Chrome Web Store](https://chromewebstore.google.com/detail/google-translate/aapbdbdomjkkjkaonfhkkikfgjllcleb), activate Biling-Paper first, then click the Google Translate icon → **Translate this page**.

### Usage Workflow
Always follow **① Activate Biling-Paper → ② Run Google Translate**:
1. **① Activate Parallel Mode** on the original English article using the toolbar popup or **`Alt+Shift+P`** (macOS: **`Option+Shift+P`**).
2. **② Run Google Translate** (right-click → Translate, or Google Translate extension).
3. **③ Read & Restore**: Hover or click sentences to compare original vs. translated text. Press the shortcut again to cleanly restore the original page.

### Popup Controls
| Setting | Default | Description |
| --- | --- | --- |
| **Layout Mode** | Side-by-Side | Live switch between Side-by-Side and Stacked (auto-stacks below `900px`) |
| **Split Ratio** | `50:50` | Live column width adjustment from `40:60` to `60:40` |
| **Hide Sidebars & Expand Width** | ON | Hides flanking TOC/recommendation rails and widens content up to `min(1400px, 92vw)` |
| **Exclude References** | ON | Skips References/Bibliography (can be toggled live without losing body translations) |
| **Sentence Hover & Click-Pin** | ON | Bidirectional sentence highlight on hover and pin on click |

---

<a id="how-it-works"></a>
## Patch Notes & Feedback

- 📋 **Patch Notes / Changelog**: [CHANGELOG.md](./CHANGELOG.md)
- 📰 **Report a Broken Journal Site**: [Open Site Compatibility Issue](https://github.com/chiyoung3927/Biling-Paper/issues/new?template=broken-journal-site.yml)
- 🐛 **Report a Bug**: [Open Bug Report](https://github.com/chiyoung3927/Biling-Paper/issues/new?template=bug-report.yml)
- 💡 **Suggest a Feature**: [Open Feature Request](https://github.com/chiyoung3927/Biling-Paper/issues/new?template=feature-request.yml)
- 💬 **General Feedback & Q&A**: [GitHub Discussions](https://github.com/chiyoung3927/Biling-Paper/discussions)

---

## Disclaimer, Privacy & License

- **Independent Project**: Biling-Paper is an independent open-source project and is not affiliated with or endorsed by Google or Google Translate.
- **Privacy**: Zero data collection, zero external servers. See [PRIVACY.md](./PRIVACY.md).
- **License**: Released under the **[GNU General Public License v3.0 (GPL-3.0)](./LICENSE)**. You are free to use, study, share, and modify this software, provided that derivative works remain open-source under GPLv3 and retain proper author attribution.
- **Citation**: If Biling-Paper helps your academic workflow, please click **"Cite this repository"** on GitHub or refer to [CITATION.cff](./CITATION.cff).
