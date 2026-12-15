# 500tools Formula Verification Document

All formulas implemented in `500tools` are backed by pure calculation engines in `src/calculators/` and independently verified against Python `Decimal` (`prec=28`) and published standards.

## 1. Everyday & Financial Calculators

### Percentage Calculator (`src/calculators/mathematics/percentage.ts`)
- **Modes**: 9 modes (`percent-of`, `what-percent`, `find-original`, `percent-change`, `increase-by`, `decrease-by`, `percent-difference`, `reverse-change`, `percentage-points`).
- **Formulas**: Standard proportional arithmetic using `Decimal.js`.
  - Percentage change: `(New − Original) / Original × 100` (requires `Original > 0`).
  - Percentage difference: `|A − B| / ((A + B) / 2) × 100` for non-negative `A, B` (rejects `A = B = 0`).
  - Reverse change: `Final / (1 + SignedChange / 100)` (rejects `-100%`).
- **Example**: `15% of 200 = 30`; `80 vs 120 = 40%`; `120` after `+20%` = `100`.

### Age Calculator (`src/calculators/date-and-time/age.ts`)
- **Standard**: Proleptic Gregorian calendar date-only arithmetic (`Date.UTC` integer days + strict month/leap-year validation).
- **Special cases**: Rejects future birth dates and invalid dates (e.g., `2025-02-30`, `1900-02-29`). Supports `feb-28` and `mar-1` non-leap-year anniversary conventions for Feb 29 birthdays.
- **Example**: `2000-01-01` to `2025-01-01` = `25 years, 0 months, 0 days` (`9,132` elapsed days).

### Date Calculator (`src/calculators/date-and-time/date-diff.ts`)
- **Modes**: `difference` (elapsed vs inclusive), `add`, `subtract` (years → months clamped to month-end → weeks + days), `business-days` (configurable weekend days + user holidays + inclusive start/end), `working-offset`.
- **Example**: `2025-01-01` to `2025-01-31` = `30` elapsed days / `31` inclusive days; `2025-01-31 + 1 month` = `2025-02-28`.

### Discount Calculator (`src/calculators/shopping/discount.ts`)
- **Modes**: 6 modes (`discounted-price`, `find-discount-percent`, `find-original-price`, `sequential-discounts`, `fixed-discount`, `discount-with-tax` supporting tax-exclusive/inclusive and before/after discount order).
- **Example**: `₹1,000` with `20%` then `10%` sequential discount = `₹720.00` (`28%` effective); `₹1,000` with `20%` discount + `18%` tax after discount = `₹944.00`.

## 2. Health Calculators

### Adult BMI Calculator (`src/calculators/health/bmi.ts`)
- **Source**: CDC Adult BMI Categories (<https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html>).
- **Eligibility**: Adults aged `20` years and older (rejects `< 20`).
- **Formula**: `BMI = weight_kg / height_m²`, using exact `1 lb = 0.45359237 kg` and `1 in = 0.0254 m`. Classification uses the unrounded BMI value.
- **Example**: `70 kg, 175 cm` = `22.86` (`Healthy weight`).

### Calorie Calculator (`src/calculators/health/calorie.ts`)
- **Sources**:
  - Mifflin et al. (1990) (<https://pubmed.ncbi.nlm.nih.gov/2305711/>) — validated in adults aged 19–78: `REE = 10W + 6.25H − 5A + 5` (male) / `− 161` (female).
  - Revised Harris–Benedict (Roza & Shizgal, 1984): `BMR = 88.362 + 13.397W + 4.799H − 5.677A` (male) / `447.593 + 9.247W + 3.098H − 4.330A` (female).
  - Katch–McArdle: `RMR = 370 + 21.6 × LBM_kg`, where `LBM = W × (1 − bodyFat% / 100)`.
- **TDEE**: `Resting × ActivityMultiplier` (`1.2`, `1.375`, `1.55`, `1.725`, `1.9` heuristic multipliers).
- **Example**: Male `30y`, `180cm`, `80kg`, `20%` BF, `1.55` multiplier: Mifflin `1,780 kcal/day` (`2,759 kcal/day` TDEE); Harris–Benedict `1,853.63 kcal/day`; Katch–McArdle `1,752.4 kcal/day`.

## 3. Education

### GPA Calculator (`src/calculators/education/gpa.ts`)
- **Modes**: Semester GPA, Cumulative GPA (exact quality points or approximate from rounded GPA), Target GPA.
- **Scales**: Example `4.0`, `4.3`, `5.0`, `10.0`, and `custom` scales with explicit course status inclusion/exclusion (`graded`, `pass-fail`, `withdrawn`, `incomplete`, `repeated`, `transfer`).
- **Example**: `(4×3 + 3×4 + 2×2) / 9 = 3.11`; Cumulative `(3.0×60 + 3.5×15) / 75 = 3.10`; Target `3.2` over `15` future credits from `3.0` (`60` credits) = `4.00`.

## 4. Bidirectional Unit Converters (`src/calculators/converters/unit-converter.ts`)
- **Mass (`kg-to-lbs`)**: `1 lb = 0.45359237 kg` (avoirdupois; rejects negative mass).
- **Length (`cm-to-inches`, `feet-to-meters`, `km-to-miles`)**: `1 in = 2.54 cm`, `1 ft = 0.3048 m`, `1 mi = 1,609.344 m`.
- **Temperature (`celsius-to-fahrenheit`)**: `°F = °C × 9/5 + 32` (absolute mode rejects `< 0 K`); separate `difference` mode uses `9/5` without offset.
- **Volume (`liters-to-gallons`)**: `1 US gal = 3.785411784 L`, `1 Imperial gal = 4.54609 L`.
- **Digital Storage (`mb-to-gb`)**: NIST SI decimal (`1 GB = 1,000 MB`) and IEC binary (`1 GiB = 1,024 MiB`) (<https://physics.nist.gov/cuu/Units/binary.html>).
- **Time (`hours-to-minutes`)**: `1 hr = 60 min = 3,600 s`, plus `hr:min` duration helper.
