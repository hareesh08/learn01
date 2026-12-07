PYTHON := .venv/Scripts/python.exe
NPM := npm.cmd

.PHONY: check lint-lines doc-check content-validate contrast-check backend-test frontend-test

lint-lines:
	$(PYTHON) scripts/check_line_limits.py

doc-check:
	$(PYTHON) scripts/doc_check.py

content-validate:
	$(PYTHON) scripts/content_validate.py

contrast-check:
	node scripts/check_contrast.mjs

backend-test:
	cd backend && ../$(PYTHON) -m ruff check app tests && ../$(PYTHON) -m black --check app tests && ../$(PYTHON) -m mypy --strict app && ../$(PYTHON) -m pytest --cov=app/services --cov-fail-under=90

frontend-test:
	cd frontend && $(NPM) run lint && $(NPM) run typecheck && $(NPM) test -- --run

check: lint-lines doc-check content-validate contrast-check backend-test frontend-test
