# Changelog / 패치노트

All notable changes to **Biling-Paper: Side-by-Side Academic Paper Translator** are documented in this file.  
**Biling-Paper**의 모든 주요 변경 사항과 버그 수정 내역을 기록합니다.  
Format follows [Keep a Changelog](https://keepachangelog.com/) and [Semantic Versioning](https://semver.org/).

---

## [1.0.0] — 2026-12-01

### Added / 신규 기능
- **Side-by-Side Bilingual Layout / 문단 단위 병렬 대조 뷰어**: Wraps English academic paper blocks into CSS Grid pairs (`.bi-orig` locked with `translate="no"` + translatable `.bi-trans`).
- **Bidirectional Sentence Hover & Click-to-Pin / 문장 단위 양방향 호버 연동 & 클릭 고정**:
  - Academic-aware sentence segmentation protecting abbreviations (`et al.`, `Fig.`, `Eq.`, `e.g.`, `p < 0.05`), numbered section headings (`1. Introduction`), and inline math/citations.
  - Hovering highlights matched sentence pairs on both sides and increases original text contrast (`opacity: 0.8 → 1.0`).
  - Clicking pins the highlight; clicking again or pressing `Esc` unpins (does not interfere with links or text drag selection).
- **Academic Platform Optimizations / 주요 학술 플랫폼 최적화**:
  - Priority main-content detection for arXiv HTML / ar5iv, ScienceDirect, Springer Nature, Wiley, Taylor & Francis, SAGE, PubMed Central, JSTOR, Oxford/Cambridge Academic, and more.
  - Support for ScienceDirect `div.u-margin-s-bottom` paragraphs and geometry-based flanking sticky/fixed sidebar hiding.
  - Translation protection (`translate="no"` + `notranslate`) for `MathML`, `MathJax`, `KaTeX`, `code`/`pre`, and citation links inside `.bi-trans`.
  - Smart debounced `MutationObserver` for dynamically/lazy-loaded sections.
- **Typography & Responsive Design / 타이포그래피 & 반응형**:
  - **Noto Sans KR** priority font stack and Korean word-level line wrapping (`word-break: keep-all`) on `.bi-trans` while preserving monospace/math fonts.
  - Automatic responsive switch to Stacked layout at viewport widths `<= 900px`.
- **Popup Settings & Shortcut / 팝업 UI & 단축키**:
  - Instant toggle via `Alt+Shift+P` (macOS: `Option+Shift+P`) with per-tab `ON` badge.
  - Live controls persisted in `chrome.storage.local`: Side-by-Side / Stacked, 40:60–60:40 ratio slider, sidebar hiding & width expansion (`min(1400px, 92vw)`), real-time References exclusion, and sentence hover sync.
- **Clean Restore & Safety Toast / 완벽한 원복 & 오작동 방지 토스트**:
  - 100% lossless restoration of original DOM, `translate`/`class` attributes, and injected CSS on toggle OFF.
  - Shadow DOM warning toast preventing activation on already-translated pages (`html.translated-ltr` or Google Translate `<font>` wrappers).

### Fixed / 초기 검증 중 수정
- Fixed long inline citation links (`white-space: nowrap` / `inline-flex`, e.g., on ScienceDirect) overflowing across the center divider into the translated column.
- Fixed numbered section headings (e.g., `1. Introduction`, `2.1. Related Work`) being split after the leading number period.
- Fixed empty `class=""` attributes remaining on elements that originally had no `class` attribute after Clean Restore.
