package com.tymur.smartfinancetracker.service;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.Image;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfTemplate;
import com.lowagie.text.pdf.PdfWriter;
import com.tymur.smartfinancetracker.model.Transaction;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

@Service
public class PdfReportService {

    private final TransactionService transactionService;
    private final BudgetLimitService budgetLimitService;

    private static final Color NAVY = new Color(8, 27, 66);
    private static final Color NAVY_2 = new Color(15, 60, 140);
    private static final Color BLUE = new Color(36, 105, 245);
    private static final Color CYAN = new Color(8, 145, 178);
    private static final Color GREEN = new Color(0, 154, 104);
    private static final Color RED = new Color(222, 54, 75);
    private static final Color LIGHT_BG = new Color(247, 250, 255);
    private static final Color LIGHT_BLUE = new Color(237, 246, 255);
    private static final Color LIGHT_GREEN = new Color(231, 249, 239);
    private static final Color LIGHT_RED = new Color(255, 239, 243);
    private static final Color BORDER = new Color(218, 228, 244);
    private static final Color MUTED = new Color(91, 108, 139);
    private static final Color WHITE = Color.WHITE;
    private static final Color SOFT_PANEL = new Color(252, 254, 255);
    private static final Color HEADER_PANEL = new Color(10, 38, 91);
    private static final Color PAGE_BG = new Color(244, 248, 253);
    private static final Color ROW_BG = new Color(251, 253, 255);

    public PdfReportService(TransactionService transactionService,
                            BudgetLimitService budgetLimitService) {
        this.transactionService = transactionService;
        this.budgetLimitService = budgetLimitService;
    }

    public byte[] generateFinanceReport(String email) {
        return generateFinanceReport(email, "ru", null, null);
    }

    public byte[] generateFinanceReport(String email, String lang) {
        return generateFinanceReport(email, lang, null, null);
    }

    public byte[] generateFinanceReport(String email, String lang, String dateFrom, String dateTo) {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 34, 34, 34, 42);

        try {
            PdfWriter writer = PdfWriter.getInstance(document, outputStream);
            writer.setPageEvent(new ReportPageEvent(normalizeLang(lang)));
            document.open();

            LocalDate from = parseDateOrNull(dateFrom);
            LocalDate to = parseDateOrNull(dateTo);


            if (from == null && to == null) {
                LocalDate today = LocalDate.now();
                from = today.withDayOfMonth(1);
                to = today.withDayOfMonth(today.lengthOfMonth());
            }

            List<Transaction> allTransactions = transactionService.getTransactionsByUserEmail(email);
            List<Transaction> periodTransactions = filterTransactionsByPeriod(allTransactions, from, to);

            PeriodStats stats = buildPeriodStats(periodTransactions, from, to);

            Font titleFont = createFont(21.5f, Font.BOLD, WHITE);
            Font subtitleFont = createFont(8.8f, Font.NORMAL, new Color(224, 233, 248));
            Font sectionFont = createFont(13.2f, Font.BOLD, NAVY);
            Font normalFont = createFont(9.1f, Font.NORMAL, NAVY);
            Font mutedFont = createFont(8.2f, Font.NORMAL, MUTED);
            Font boldFont = createFont(9.2f, Font.BOLD, NAVY);
            Font whiteBoldFont = createFont(9.7f, Font.BOLD, WHITE);
            Font kpiValueFont = createFont(15.6f, Font.BOLD, NAVY);

            addReportHeader(document, writer, titleFont, subtitleFont, email, lang, stats);
            addExecutiveSummary(document, writer, stats, normalFont, boldFont, mutedFont, lang);

            addSectionTitle(document, writer, tr(lang, "sectionPeriodOverview"), sectionFont, "overview");
            addKpiCards(document, writer, stats, kpiValueFont, boldFont, mutedFont, lang);

            addSectionTitle(document, writer, tr(lang, "sectionPeriodDetails"), sectionFont, "details");
            addPeriodDetailsTable(document, writer, stats, normalFont, boldFont, lang);

            addSectionTitle(document, writer, tr(lang, "sectionInsights"), sectionFont, "insights");
            addFinancialInsights(document, writer, stats, normalFont, boldFont, lang);

            document.newPage();

            addSectionTitle(document, writer, getBreakdownSectionTitle(lang, stats.breakdownMode), sectionFont, "breakdown");
            addBreakdownChart(document, writer, stats.breakdownRows, lang);
            addBreakdownTable(document, stats.breakdownRows, normalFont, whiteBoldFont, lang, stats.breakdownMode);

            document.close();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF report", e);
        }

        return outputStream.toByteArray();
    }

    // ==================================================
    // BLOCK 1 — REPORT HEADER
    // ==================================================

    private void addReportHeader(Document document,
                                 PdfWriter writer,
                                 Font titleFont,
                                 Font subtitleFont,
                                 String email,
                                 String lang,
                                 PeriodStats stats) throws Exception {

        PdfPTable header = new PdfPTable(new float[]{1.45f, 0.95f});
        header.setWidthPercentage(100);
        header.setSpacingAfter(10f);

        PdfPCell left = new PdfPCell();
        left.setBackgroundColor(HEADER_PANEL);
        left.setBorder(Rectangle.NO_BORDER);
        left.setPaddingTop(16f);
        left.setPaddingBottom(15f);
        left.setPaddingLeft(20f);
        left.setPaddingRight(12f);

        Paragraph title = new Paragraph(tr(lang, "reportTitle"), titleFont);
        title.setLeading(23f);
        title.setSpacingAfter(9f);
        left.addElement(title);

        PdfPTable metaTable = new PdfPTable(1);
        metaTable.setWidthPercentage(100);
        metaTable.addCell(createHeaderMetaTextCell(tr(lang, "user") + ": " + email, subtitleFont));
        metaTable.addCell(createHeaderMetaTextCell(tr(lang, "created") + ": " + LocalDate.now(), subtitleFont));
        metaTable.addCell(createHeaderMetaTextCell(tr(lang, "period") + ": " + stats.periodLabel, subtitleFont));
        metaTable.addCell(createHeaderMetaTextCell(tr(lang, "reportType") + ": " + tr(lang, "periodFinanceAnalytics"), subtitleFont));

        left.addElement(metaTable);

        PdfPCell right = new PdfPCell();
        right.setBackgroundColor(HEADER_PANEL);
        right.setBorder(Rectangle.NO_BORDER);
        right.setPaddingTop(14f);
        right.setPaddingBottom(14f);
        right.setPaddingLeft(6f);
        right.setPaddingRight(20f);
        right.setVerticalAlignment(Element.ALIGN_MIDDLE);
        right.addElement(createHeaderMiniChart(writer, stats));

        header.addCell(left);
        header.addCell(right);
        document.add(header);
    }

    private PdfPCell createHeaderMetaTextCell(String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setBackgroundColor(HEADER_PANEL);
        cell.setPaddingTop(2.3f);
        cell.setPaddingBottom(2.3f);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return cell;
    }

    private Image createHeaderMiniChart(PdfWriter writer, PeriodStats stats) throws Exception {
        int width = 190;
        int height = 98;

        PdfTemplate template = writer.getDirectContent().createTemplate(width, height);

        template.setColorFill(new Color(8, 31, 77));
        template.roundRectangle(0, 0, width, height, 7f);
        template.fill();

        template.setColorStroke(new Color(26, 70, 145));
        template.setLineWidth(0.6f);
        for (int i = 0; i < 4; i++) {
            float y = 20 + i * 16;
            template.moveTo(14, y);
            template.lineTo(width - 14, y);
            template.stroke();
        }

        int bars = 7;
        float barWidth = 10f;
        float base = 18f;
        for (int i = 0; i < bars; i++) {
            float h = 12 + i * 7;
            float x = 42 + i * 18;
            template.setColorFill(new Color(51, 120, 245));
            template.roundRectangle(x, base, barWidth, h, 2f);
            template.fill();
        }

        template.setColorStroke(new Color(176, 205, 255));
        template.setLineWidth(1.1f);
        template.moveTo(42, base + 14);
        template.curveTo(74, base + 22, 102, base + 36, 128, base + 50);
        template.curveTo(145, base + 59, 160, base + 66, 174, base + 76);
        template.stroke();

        template.setColorFill(new Color(176, 205, 255));
        template.circle(174, base + 76, 2.6f);
        template.fill();

        Image image = Image.getInstance(template);
        image.setAlignment(Element.ALIGN_RIGHT);
        return image;
    }

    // ==================================================
    // BLOCK 2 — EXECUTIVE SUMMARY
    // ==================================================

    private void addExecutiveSummary(Document document,
                                     PdfWriter writer,
                                     PeriodStats stats,
                                     Font normalFont,
                                     Font boldFont,
                                     Font mutedFont,
                                     String lang) throws Exception {

        double expenseRatio = stats.income > 0 ? (stats.expense / stats.income) * 100 : 0;
        double savingRate = stats.income > 0 ? (stats.balance / stats.income) * 100 : 0;

        PdfPTable box = new PdfPTable(1);
        box.setWidthPercentage(100);
        box.setSpacingAfter(9f);

        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(SOFT_PANEL);
        cell.setBorderColor(BORDER);
        cell.setPaddingTop(10f);
        cell.setPaddingBottom(10f);
        cell.setPaddingLeft(18f);
        cell.setPaddingRight(18f);

        Paragraph title = new Paragraph(tr(lang, "executiveSummary"), createFont(12.2f, Font.BOLD, NAVY));
        title.setSpacingAfter(5f);

        String status;
        if (stats.transactionCount == 0) {
            status = tr(lang, "statusNoTransactions");
        } else if (stats.balance > 0) {
            status = tr(lang, "statusPositive");
        } else if (stats.balance < 0) {
            status = tr(lang, "statusNegative");
        } else {
            status = tr(lang, "statusNeutral");
        }

        Paragraph text = new Paragraph(
                status + "\n" +
                        tr(lang, "expenseRatio") + ": " + formatPercent(expenseRatio) + ".\n" +
                        tr(lang, "savingRate") + ": " + formatPercent(savingRate) + ".",
                normalFont
        );
        text.setLeading(13f);

        Paragraph note = new Paragraph(tr(lang, "summaryNote"), mutedFont);
        note.setSpacingBefore(5f);
        note.setLeading(12f);

        cell.addElement(title);
        cell.addElement(text);
        cell.addElement(note);

        box.addCell(cell);
        document.add(box);
    }

    // ==================================================
    // BLOCK 3 — KPI CARDS
    // ==================================================

    private void addKpiCards(Document document,
                             PdfWriter writer,
                             PeriodStats stats,
                             Font valueFont,
                             Font labelFont,
                             Font mutedFont,
                             String lang) throws Exception {

        PdfPTable cards = new PdfPTable(3);
        cards.setWidthPercentage(100);
        cards.setSpacingAfter(9f);
        cards.setWidths(new float[]{1f, 1f, 1f});

        cards.addCell(createKpiCell(
                writer,
                tr(lang, "periodIncome"),
                formatMoney(stats.income),
                tr(lang, "periodIncomeDescription"),
                LIGHT_GREEN,
                GREEN,
                "income",
                valueFont,
                labelFont,
                mutedFont
        ));

        cards.addCell(createKpiCell(
                writer,
                tr(lang, "periodExpense"),
                formatMoney(stats.expense),
                tr(lang, "periodExpenseDescription"),
                LIGHT_RED,
                RED,
                "expense",
                valueFont,
                labelFont,
                mutedFont
        ));

        cards.addCell(createKpiCell(
                writer,
                tr(lang, "periodBalance"),
                formatMoney(stats.balance),
                tr(lang, "periodBalanceDescription"),
                LIGHT_BLUE,
                BLUE,
                "balance",
                valueFont,
                labelFont,
                mutedFont
        ));

        document.add(cards);
    }

    private PdfPCell createKpiCell(PdfWriter writer,
                                   String label,
                                   String value,
                                   String description,
                                   Color background,
                                   Color accent,
                                   String iconKey,
                                   Font valueFont,
                                   Font labelFont,
                                   Font mutedFont) throws Exception {

        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(WHITE);
        cell.setBorderColor(BORDER);
        cell.setPaddingTop(10f);
        cell.setPaddingBottom(10f);
        cell.setPaddingLeft(12f);
        cell.setPaddingRight(12f);

        PdfPTable accentLine = new PdfPTable(1);
        accentLine.setWidthPercentage(100);
        accentLine.setSpacingAfter(7f);

        PdfPCell accentCell = new PdfPCell();
        accentCell.setFixedHeight(2f);
        accentCell.setBackgroundColor(accent);
        accentCell.setBorder(Rectangle.NO_BORDER);
        accentCell.setPadding(0f);
        accentLine.addCell(accentCell);
        cell.addElement(accentLine);

        Paragraph labelParagraph = new Paragraph(label, labelFont);
        labelParagraph.setSpacingAfter(4f);
        cell.addElement(labelParagraph);

        Paragraph valueParagraph = new Paragraph(value, valueFont);
        valueParagraph.setSpacingAfter(3f);

        Paragraph descriptionParagraph = new Paragraph(description, mutedFont);

        cell.addElement(valueParagraph);
        cell.addElement(descriptionParagraph);

        return cell;
    }

    // ==================================================
    // BLOCK 4 — PERIOD DETAILS TABLE
    // ==================================================

    private void addPeriodDetailsTable(Document document,
                                       PdfWriter writer,
                                       PeriodStats stats,
                                       Font normalFont,
                                       Font boldFont,
                                       String lang) throws Exception {

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        table.setSpacingAfter(6f);
        table.setWidths(new float[]{2.5f, 2f});

        addDetailRow(table, writer, "ops", tr(lang, "operationsCount"), String.valueOf(stats.transactionCount), boldFont, normalFont, 0);
        addDetailRow(table, writer, "avg", tr(lang, "averageExpensePerDay"), formatMoney(stats.averageExpensePerDay), boldFont, normalFont, 1);
        addDetailRow(table, writer, "max", tr(lang, "biggestExpense"), formatMoney(stats.biggestExpense), boldFont, normalFont, 2);
        addDetailRow(table, writer, "category", tr(lang, "topExpenseCategory"), translateCategory(lang, stats.topExpenseCategory), boldFont, normalFont, 3);
        addDetailRow(table, writer, "best", tr(lang, "bestPeriod"), stats.bestPeriodLabel, boldFont, normalFont, 4);
        addDetailRow(table, writer, "worst", tr(lang, "worstPeriod"), stats.worstPeriodLabel, boldFont, normalFont, 5);

        document.add(table);
    }

    private void addDetailRow(PdfPTable table,
                              PdfWriter writer,
                              String iconKey,
                              String label,
                              String value,
                              Font labelFont,
                              Font valueFont,
                              int index) throws Exception {

        Color rowBg = (index % 2 == 0) ? WHITE : ROW_BG;

        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setHorizontalAlignment(Element.ALIGN_LEFT);
        labelCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        labelCell.setBackgroundColor(rowBg);
        labelCell.setBorderColor(BORDER);
        labelCell.setPaddingTop(6.8f);
        labelCell.setPaddingBottom(6.8f);
        labelCell.setPaddingLeft(8f);
        labelCell.setPaddingRight(8f);

        PdfPCell valueCell = new PdfPCell(new Phrase(value == null ? "-" : value, valueFont));
        valueCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        valueCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        valueCell.setBackgroundColor(rowBg);
        valueCell.setBorderColor(BORDER);
        valueCell.setPaddingTop(6.8f);
        valueCell.setPaddingBottom(6.8f);
        valueCell.setPaddingLeft(8f);
        valueCell.setPaddingRight(8f);

        table.addCell(labelCell);
        table.addCell(valueCell);
    }

    // ==================================================
    // BLOCK 5 — SECTION TITLE
    // ==================================================

    private void addSectionTitle(Document document,
                                 PdfWriter writer,
                                 String title,
                                 Font sectionFont,
                                 String iconKey) throws Exception {

        PdfPTable wrapper = new PdfPTable(1);
        wrapper.setWidthPercentage(100);
        wrapper.setSpacingBefore(10f);
        wrapper.setSpacingAfter(6f);

        PdfPCell wrapCell = new PdfPCell();
        wrapCell.setBorder(Rectangle.NO_BORDER);
        wrapCell.setPadding(0f);

        Paragraph titleParagraph = new Paragraph(title, sectionFont);
        titleParagraph.setSpacingAfter(5f);
        wrapCell.addElement(titleParagraph);

        PdfPTable underline = new PdfPTable(new float[]{0.22f, 3.2f});
        underline.setWidthPercentage(100);
        underline.setSpacingBefore(0f);

        PdfPCell accentCell = new PdfPCell();
        accentCell.setFixedHeight(1.6f);
        accentCell.setBackgroundColor(NAVY_2);
        accentCell.setBorder(Rectangle.NO_BORDER);
        accentCell.setPadding(0f);

        PdfPCell lineCell = new PdfPCell();
        lineCell.setFixedHeight(1.6f);
        lineCell.setBackgroundColor(new Color(226, 235, 248));
        lineCell.setBorder(Rectangle.NO_BORDER);
        lineCell.setPadding(0f);

        underline.addCell(accentCell);
        underline.addCell(lineCell);

        // OpenPDF не разрешает добавлять PdfPCell внутрь PdfPCell через addElement().
        // Поэтому добавляем таблицу underline напрямую.
        wrapCell.addElement(underline);

        wrapper.addCell(wrapCell);
        document.add(wrapper);
    }

    // ==================================================
    // BLOCK 5A — VECTOR ICONS
    // ==================================================

    private Image createIconBadge(PdfWriter writer,
                                  String iconKey,
                                  float size,
                                  Color background,
                                  Color foreground) throws Exception {

        PdfTemplate template = writer.getDirectContent().createTemplate(size, size);

        float radius = Math.max(4f, size * 0.26f);

        // Clean vector badge: no emojis, no font icons.
        // Everything is drawn as PDF paths, so it renders sharply in every PDF viewer.
        template.setColorFill(background);
        template.roundRectangle(0, 0, size, size, radius);
        template.fill();

        boolean lightBackground = isLightColor(background);

        if (lightBackground) {
            template.setColorFill(blendColor(foreground, WHITE, 0.86f));
            template.circle(size * 0.78f, size * 0.78f, size * 0.18f);
            template.fill();

            template.setColorStroke(blendColor(foreground, WHITE, 0.55f));
            template.setLineWidth(Math.max(0.9f, size * 0.045f));
            template.roundRectangle(size * 0.08f, size * 0.08f, size * 0.84f, size * 0.84f, radius * 0.76f);
            template.stroke();
        } else {
            template.setColorFill(blendColor(background, WHITE, 0.13f));
            template.roundRectangle(size * 0.10f, size * 0.10f, size * 0.80f, size * 0.80f, radius * 0.70f);
            template.fill();
        }

        template.setColorStroke(foreground);
        template.setColorFill(foreground);
        template.setLineWidth(Math.max(1.45f, size * 0.075f));

        drawVectorIcon(template, iconKey, size);

        Image image = Image.getInstance(template);
        image.scaleAbsolute(size, size);
        image.setAlignment(Element.ALIGN_LEFT);
        return image;
    }

    private boolean isLightColor(Color color) {
        if (color == null) {
            return true;
        }

        int brightness = (color.getRed() * 299 + color.getGreen() * 587 + color.getBlue() * 114) / 1000;
        return brightness > 190;
    }

    private Color blendColor(Color base, Color target, float targetRatio) {
        if (base == null) {
            base = WHITE;
        }

        if (target == null) {
            target = WHITE;
        }

        float ratio = Math.max(0f, Math.min(1f, targetRatio));
        int r = Math.round(base.getRed() * (1f - ratio) + target.getRed() * ratio);
        int g = Math.round(base.getGreen() * (1f - ratio) + target.getGreen() * ratio);
        int b = Math.round(base.getBlue() * (1f - ratio) + target.getBlue() * ratio);

        return new Color(r, g, b);
    }

    private void drawVectorIcon(PdfTemplate t, String key, float s) {
        if (key == null) {
            key = "info";
        }

        switch (key) {
            case "user":
                drawUserIcon(t, s);
                break;
            case "calendar":
                drawCalendarIcon(t, s);
                break;
            case "document":
                drawDocumentIcon(t, s);
                break;
            case "summary":
                drawClipboardIcon(t, s);
                break;
            case "overview":
                drawPieIcon(t, s);
                break;
            case "details":
                drawListIcon(t, s);
                break;
            case "breakdown":
                drawBarChartIcon(t, s);
                break;
            case "insights":
                drawAnalyticsIcon(t, s);
                break;
            case "result":
                drawTargetIcon(t, s);
                break;
            case "recommendations":
                drawBulbIcon(t, s);
                break;
            case "income":
                drawArrowUpIcon(t, s);
                break;
            case "expense":
                drawArrowDownIcon(t, s);
                break;
            case "balance":
                drawBalanceIcon(t, s);
                break;
            case "ops":
                drawStackIcon(t, s);
                break;
            case "avg":
                drawClockIcon(t, s);
                break;
            case "max":
                drawTriangleIcon(t, s);
                break;
            case "category":
                drawTagIcon(t, s);
                break;
            case "best":
                drawCupIcon(t, s);
                break;
            case "worst":
                drawWarningIcon(t, s);
                break;
            case "check":
                drawCheckCircleIcon(t, s);
                break;
            case "info":
            default:
                drawInfoIcon(t, s);
                break;
        }
    }

    private void drawUserIcon(PdfTemplate t, float s) {
        t.circle(s * 0.50f, s * 0.63f, s * 0.12f);
        t.stroke();

        t.arc(s * 0.28f, s * 0.18f, s * 0.72f, s * 0.46f, 25, 130);
        t.stroke();
    }

    private void drawCalendarIcon(PdfTemplate t, float s) {
        t.roundRectangle(s * 0.22f, s * 0.22f, s * 0.56f, s * 0.48f, 3f);
        t.stroke();

        t.moveTo(s * 0.22f, s * 0.58f);
        t.lineTo(s * 0.78f, s * 0.58f);
        t.stroke();

        t.moveTo(s * 0.34f, s * 0.74f);
        t.lineTo(s * 0.34f, s * 0.64f);
        t.stroke();

        t.moveTo(s * 0.66f, s * 0.74f);
        t.lineTo(s * 0.66f, s * 0.64f);
        t.stroke();
    }

    private void drawDocumentIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.30f, s * 0.18f);
        t.lineTo(s * 0.58f, s * 0.18f);
        t.lineTo(s * 0.72f, s * 0.32f);
        t.lineTo(s * 0.72f, s * 0.78f);
        t.lineTo(s * 0.30f, s * 0.78f);
        t.lineTo(s * 0.30f, s * 0.18f);
        t.stroke();

        t.moveTo(s * 0.58f, s * 0.18f);
        t.lineTo(s * 0.58f, s * 0.32f);
        t.lineTo(s * 0.72f, s * 0.32f);
        t.stroke();

        t.moveTo(s * 0.38f, s * 0.56f);
        t.lineTo(s * 0.64f, s * 0.56f);
        t.stroke();

        t.moveTo(s * 0.38f, s * 0.46f);
        t.lineTo(s * 0.64f, s * 0.46f);
        t.stroke();
    }

    private void drawClipboardIcon(PdfTemplate t, float s) {
        t.roundRectangle(s * 0.28f, s * 0.18f, s * 0.44f, s * 0.58f, 4f);
        t.stroke();

        t.roundRectangle(s * 0.39f, s * 0.68f, s * 0.22f, s * 0.10f, 3f);
        t.stroke();

        t.moveTo(s * 0.38f, s * 0.54f);
        t.lineTo(s * 0.62f, s * 0.54f);
        t.stroke();

        t.moveTo(s * 0.38f, s * 0.42f);
        t.lineTo(s * 0.62f, s * 0.42f);
        t.stroke();
    }

    private void drawPieIcon(PdfTemplate t, float s) {
        t.circle(s * 0.5f, s * 0.5f, s * 0.2f);
        t.stroke();

        t.moveTo(s * 0.5f, s * 0.5f);
        t.lineTo(s * 0.5f, s * 0.7f);
        t.stroke();

        t.moveTo(s * 0.5f, s * 0.5f);
        t.lineTo(s * 0.66f, s * 0.5f);
        t.stroke();

        t.arc(s * 0.5f, s * 0.5f, s * 0.74f, s * 0.74f, 180, 90);
        t.stroke();
    }

    private void drawListIcon(PdfTemplate t, float s) {
        for (int i = 0; i < 3; i++) {
            float y = s * (0.65f - i * 0.16f);
            t.circle(s * 0.34f, y, 1.6f);
            t.fill();
            t.moveTo(s * 0.46f, y);
            t.lineTo(s * 0.68f, y);
            t.stroke();
        }
    }

    private void drawBarChartIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.24f, s * 0.24f);
        t.lineTo(s * 0.24f, s * 0.72f);
        t.lineTo(s * 0.74f, s * 0.72f);
        t.stroke();

        t.rectangle(s * 0.32f, s * 0.28f, s * 0.08f, s * 0.16f);
        t.fill();

        t.rectangle(s * 0.46f, s * 0.28f, s * 0.08f, s * 0.26f);
        t.fill();

        t.rectangle(s * 0.60f, s * 0.28f, s * 0.08f, s * 0.38f);
        t.fill();
    }

    private void drawAnalyticsIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.24f, s * 0.24f);
        t.lineTo(s * 0.24f, s * 0.72f);
        t.lineTo(s * 0.74f, s * 0.72f);
        t.stroke();

        t.moveTo(s * 0.30f, s * 0.34f);
        t.lineTo(s * 0.42f, s * 0.46f);
        t.lineTo(s * 0.54f, s * 0.42f);
        t.lineTo(s * 0.68f, s * 0.62f);
        t.stroke();

        t.circle(s * 0.30f, s * 0.34f, 1.5f); t.fill();
        t.circle(s * 0.42f, s * 0.46f, 1.5f); t.fill();
        t.circle(s * 0.54f, s * 0.42f, 1.5f); t.fill();
        t.circle(s * 0.68f, s * 0.62f, 1.5f); t.fill();
    }

    private void drawTargetIcon(PdfTemplate t, float s) {
        t.circle(s * 0.50f, s * 0.50f, s * 0.20f);
        t.stroke();
        t.circle(s * 0.50f, s * 0.50f, s * 0.10f);
        t.stroke();

        t.moveTo(s * 0.50f, s * 0.50f);
        t.lineTo(s * 0.70f, s * 0.68f);
        t.stroke();

        t.moveTo(s * 0.62f, s * 0.68f);
        t.lineTo(s * 0.70f, s * 0.68f);
        t.lineTo(s * 0.70f, s * 0.60f);
        t.stroke();
    }

    private void drawBulbIcon(PdfTemplate t, float s) {
        t.arc(s * 0.30f, s * 0.34f, s * 0.70f, s * 0.72f, 200, 140);
        t.stroke();

        t.moveTo(s * 0.42f, s * 0.34f);
        t.lineTo(s * 0.58f, s * 0.34f);
        t.stroke();

        t.moveTo(s * 0.44f, s * 0.28f);
        t.lineTo(s * 0.56f, s * 0.28f);
        t.stroke();
    }

    private void drawArrowUpIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.34f, s * 0.30f);
        t.lineTo(s * 0.56f, s * 0.52f);
        t.stroke();

        t.moveTo(s * 0.56f, s * 0.52f);
        t.lineTo(s * 0.56f, s * 0.40f);
        t.stroke();

        t.moveTo(s * 0.56f, s * 0.52f);
        t.lineTo(s * 0.44f, s * 0.52f);
        t.stroke();

        t.moveTo(s * 0.34f, s * 0.30f);
        t.lineTo(s * 0.34f, s * 0.66f);
        t.lineTo(s * 0.70f, s * 0.66f);
        t.stroke();
    }

    private void drawArrowDownIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.34f, s * 0.64f);
        t.lineTo(s * 0.56f, s * 0.42f);
        t.stroke();

        t.moveTo(s * 0.56f, s * 0.42f);
        t.lineTo(s * 0.56f, s * 0.54f);
        t.stroke();

        t.moveTo(s * 0.56f, s * 0.42f);
        t.lineTo(s * 0.44f, s * 0.42f);
        t.stroke();

        t.moveTo(s * 0.34f, s * 0.64f);
        t.lineTo(s * 0.34f, s * 0.28f);
        t.lineTo(s * 0.70f, s * 0.28f);
        t.stroke();
    }

    private void drawBalanceIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.50f, s * 0.26f);
        t.lineTo(s * 0.50f, s * 0.68f);
        t.stroke();

        t.moveTo(s * 0.34f, s * 0.58f);
        t.lineTo(s * 0.66f, s * 0.58f);
        t.stroke();

        t.moveTo(s * 0.42f, s * 0.58f);
        t.lineTo(s * 0.36f, s * 0.46f);
        t.stroke();

        t.moveTo(s * 0.58f, s * 0.58f);
        t.lineTo(s * 0.64f, s * 0.46f);
        t.stroke();

        t.arc(s * 0.28f, s * 0.36f, s * 0.44f, s * 0.48f, 180, 180);
        t.stroke();

        t.arc(s * 0.56f, s * 0.36f, s * 0.72f, s * 0.48f, 180, 180);
        t.stroke();

        t.moveTo(s * 0.42f, s * 0.24f);
        t.lineTo(s * 0.58f, s * 0.24f);
        t.stroke();
    }

    private void drawStackIcon(PdfTemplate t, float s) {
        t.roundRectangle(s * 0.30f, s * 0.30f, s * 0.34f, s * 0.10f, 2f);
        t.stroke();
        t.roundRectangle(s * 0.34f, s * 0.46f, s * 0.34f, s * 0.10f, 2f);
        t.stroke();
        t.roundRectangle(s * 0.38f, s * 0.62f, s * 0.34f, s * 0.10f, 2f);
        t.stroke();
    }

    private void drawClockIcon(PdfTemplate t, float s) {
        t.circle(s * 0.50f, s * 0.50f, s * 0.20f);
        t.stroke();
        t.moveTo(s * 0.50f, s * 0.50f);
        t.lineTo(s * 0.50f, s * 0.62f);
        t.stroke();
        t.moveTo(s * 0.50f, s * 0.50f);
        t.lineTo(s * 0.60f, s * 0.50f);
        t.stroke();
    }

    private void drawTriangleIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.50f, s * 0.68f);
        t.lineTo(s * 0.32f, s * 0.34f);
        t.lineTo(s * 0.68f, s * 0.34f);
        t.lineTo(s * 0.50f, s * 0.68f);
        t.stroke();
    }

    private void drawTagIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.30f, s * 0.50f);
        t.lineTo(s * 0.46f, s * 0.68f);
        t.lineTo(s * 0.72f, s * 0.42f);
        t.lineTo(s * 0.54f, s * 0.24f);
        t.lineTo(s * 0.30f, s * 0.50f);
        t.stroke();

        t.circle(s * 0.52f, s * 0.52f, 1.6f);
        t.stroke();
    }

    private void drawCupIcon(PdfTemplate t, float s) {
        t.roundRectangle(s * 0.34f, s * 0.44f, s * 0.28f, s * 0.16f, 3f);
        t.stroke();
        t.arc(s * 0.60f, s * 0.46f, s * 0.72f, s * 0.58f, 270, 180);
        t.stroke();
        t.moveTo(s * 0.48f, s * 0.44f);
        t.lineTo(s * 0.48f, s * 0.32f);
        t.stroke();
        t.moveTo(s * 0.40f, s * 0.28f);
        t.lineTo(s * 0.56f, s * 0.28f);
        t.stroke();
    }

    private void drawWarningIcon(PdfTemplate t, float s) {
        t.moveTo(s * 0.50f, s * 0.70f);
        t.lineTo(s * 0.30f, s * 0.34f);
        t.lineTo(s * 0.70f, s * 0.34f);
        t.lineTo(s * 0.50f, s * 0.70f);
        t.stroke();

        t.moveTo(s * 0.50f, s * 0.58f);
        t.lineTo(s * 0.50f, s * 0.46f);
        t.stroke();

        t.circle(s * 0.50f, s * 0.40f, 1.4f);
        t.fill();
    }

    private void drawCheckCircleIcon(PdfTemplate t, float s) {
        t.circle(s * 0.50f, s * 0.50f, s * 0.22f);
        t.stroke();

        t.moveTo(s * 0.40f, s * 0.50f);
        t.lineTo(s * 0.48f, s * 0.40f);
        t.lineTo(s * 0.62f, s * 0.58f);
        t.stroke();
    }

    private void drawInfoIcon(PdfTemplate t, float s) {
        t.circle(s * 0.50f, s * 0.62f, 1.6f);
        t.fill();

        t.moveTo(s * 0.50f, s * 0.34f);
        t.lineTo(s * 0.50f, s * 0.54f);
        t.stroke();
    }

    private String getBreakdownSectionTitle(String lang, String mode) {
        if ("YEAR".equals(mode)) {
            return tr(lang, "sectionYearlyBreakdown");
        }

        if ("MONTH".equals(mode)) {
            return tr(lang, "sectionMonthlyBreakdown");
        }

        return tr(lang, "sectionDailyBreakdown");
    }

    // ==================================================
    // BLOCK 6 — BREAKDOWN CHART
    // ==================================================

    private void addBreakdownChart(Document document,
                                   PdfWriter writer,
                                   List<BreakdownRow> rows,
                                   String lang) throws Exception {

        if (rows == null || rows.isEmpty()) {
            Paragraph empty = new Paragraph(tr(lang, "noChartData"), createFont(10, Font.NORMAL, MUTED));
            empty.setSpacingAfter(12f);
            document.add(empty);
            return;
        }

        int chartWidth = 520;
        int chartHeight = 165;

        PdfContentByte cb = writer.getDirectContent();
        PdfTemplate template = cb.createTemplate(chartWidth, chartHeight);

        drawChartBackground(template, chartWidth, chartHeight);
        drawBreakdownBars(template, rows, chartWidth, chartHeight);
        drawChartLegend(template, chartWidth, chartHeight, lang);

        Image chartImage = Image.getInstance(template);
        chartImage.setAlignment(Element.ALIGN_CENTER);
        chartImage.setSpacingAfter(7f);

        document.add(chartImage);
    }

    private void drawChartBackground(PdfTemplate template, int width, int height) {
        template.setColorFill(WHITE);
        template.roundRectangle(0, 0, width, height, 8f);
        template.fill();

        template.setColorStroke(new Color(218, 228, 244));
        template.setLineWidth(0.9f);
        template.roundRectangle(0.6f, 0.6f, width - 1.2f, height - 1.2f, 8f);
        template.stroke();

        template.setColorStroke(new Color(235, 241, 249));
        template.setLineWidth(0.8f);

        int chartTop = height - 34;
        int chartBottom = 38;

        for (int i = 0; i <= 4; i++) {
            float y = chartBottom + ((chartTop - chartBottom) / 4f) * i;
            template.moveTo(42, y);
            template.lineTo(width - 24, y);
            template.stroke();
        }
    }

    private void drawBreakdownBars(PdfTemplate template,
                                   List<BreakdownRow> rows,
                                   int width,
                                   int height) throws Exception {

        BaseFont baseFont = createBaseFont(false);

        int maxItems = Math.min(rows.size(), 10);
        List<BreakdownRow> visibleData = rows.subList(Math.max(rows.size() - maxItems, 0), rows.size());

        double maxValue = 1;

        for (BreakdownRow item : visibleData) {
            maxValue = Math.max(maxValue, Math.max(item.income, item.expense));
        }

        int chartLeft = 45;
        int chartRight = width - 28;
        int chartBottom = 38;
        int chartTop = height - 38;
        int chartAreaHeight = chartTop - chartBottom;

        float groupWidth = (chartRight - chartLeft) / (float) visibleData.size();
        float barWidth = Math.min(13f, groupWidth / 4.8f);

        for (int i = 0; i < visibleData.size(); i++) {
            BreakdownRow item = visibleData.get(i);

            float incomeHeight = (float) ((item.income / maxValue) * chartAreaHeight);
            float expenseHeight = (float) ((item.expense / maxValue) * chartAreaHeight);

            if (item.income > 0 && incomeHeight < 5f) {
                incomeHeight = 5f;
            }

            if (item.expense > 0 && expenseHeight < 5f) {
                expenseHeight = 5f;
            }

            float groupX = chartLeft + i * groupWidth + groupWidth / 2f;
            float incomeX = groupX - barWidth - 3;
            float expenseX = groupX + 3;

            template.setColorFill(new Color(0, 136, 96));
            template.roundRectangle(incomeX, chartBottom, barWidth, incomeHeight, 3f);
            template.fill();

            template.setColorFill(new Color(210, 54, 76));
            template.roundRectangle(expenseX, chartBottom, barWidth, expenseHeight, 3f);
            template.fill();

            template.beginText();
            template.setFontAndSize(baseFont, 8);
            template.setColorFill(MUTED);
            template.showTextAligned(Element.ALIGN_CENTER, item.shortLabel, groupX, 20, 0);
            template.endText();
        }

        template.setColorStroke(new Color(137, 156, 190));
        template.setLineWidth(1f);
        template.moveTo(chartLeft, chartBottom);
        template.lineTo(chartRight, chartBottom);
        template.stroke();
    }

    private void drawChartLegend(PdfTemplate template, int width, int height, String lang) throws Exception {
        BaseFont baseFont = createBaseFont(true);

        template.setColorFill(GREEN);
        template.roundRectangle(45, height - 24, 10, 10, 2f);
        template.fill();

        template.beginText();
        template.setFontAndSize(baseFont, 9);
        template.setColorFill(NAVY);
        template.showTextAligned(Element.ALIGN_LEFT, tr(lang, "income"), 60, height - 22, 0);
        template.endText();

        template.setColorFill(RED);
        template.roundRectangle(140, height - 24, 10, 10, 2f);
        template.fill();

        template.beginText();
        template.setFontAndSize(baseFont, 9);
        template.setColorFill(NAVY);
        template.showTextAligned(Element.ALIGN_LEFT, tr(lang, "expense"), 155, height - 22, 0);
        template.endText();
    }

    // ==================================================
    // BLOCK 7 — BREAKDOWN TABLE
    // ==================================================

    private void addBreakdownTable(Document document,
                                   List<BreakdownRow> rows,
                                   Font normalFont,
                                   Font whiteBoldFont,
                                   String lang,
                                   String mode) throws Exception {

        if (rows == null || rows.isEmpty()) {
            Paragraph empty = new Paragraph(tr(lang, "noBreakdownData"), normalFont);
            empty.setSpacingAfter(12f);
            document.add(empty);
            return;
        }

        PdfPTable table = new PdfPTable(4);
        table.setWidthPercentage(100);
        table.setSpacingAfter(6f);
        table.setWidths(new float[]{2.2f, 2f, 2f, 2f});

        table.addCell(createHeaderCell(getBreakdownColumnTitle(lang, mode), whiteBoldFont));
        table.addCell(createHeaderCell(tr(lang, "income"), whiteBoldFont));
        table.addCell(createHeaderCell(tr(lang, "expense"), whiteBoldFont));
        table.addCell(createHeaderCell(tr(lang, "balance"), whiteBoldFont));

        for (int i = 0; i < rows.size(); i++) {
            BreakdownRow item = rows.get(i);
            Color rowBg = (i % 2 == 0) ? WHITE : ROW_BG;

            table.addCell(createBodyCell(item.label, normalFont, Element.ALIGN_LEFT, rowBg));
            table.addCell(createBodyCell(formatMoney(item.income), normalFont, Element.ALIGN_RIGHT, rowBg));
            table.addCell(createBodyCell(formatMoney(item.expense), normalFont, Element.ALIGN_RIGHT, rowBg));
            table.addCell(createMoneyCell(formatMoney(item.balance), normalFont, Element.ALIGN_RIGHT, rowBg, item.balance));
        }

        document.add(table);
    }

    private String getBreakdownColumnTitle(String lang, String mode) {
        if ("YEAR".equals(mode)) {
            return tr(lang, "year");
        }

        if ("MONTH".equals(mode)) {
            return tr(lang, "month");
        }

        return tr(lang, "day");
    }

    // ==================================================
    // BLOCK 8 — FINANCIAL INSIGHTS
    // ==================================================

    private void addFinancialInsights(Document document,
                                      PdfWriter writer,
                                      PeriodStats stats,
                                      Font normalFont,
                                      Font boldFont,
                                      String lang) throws Exception {

        double expenseRatio = stats.income > 0 ? stats.expense / stats.income * 100 : 0;
        double savingRate = stats.income > 0 ? stats.balance / stats.income * 100 : 0;
        boolean noData = stats.transactionCount == 0;
        boolean positive = stats.balance >= 0;

        Color bg = noData ? LIGHT_BLUE : (positive ? LIGHT_GREEN : LIGHT_RED);
        Color accent = noData ? BLUE : (positive ? GREEN : RED);

        PdfPTable insights = new PdfPTable(1);
        insights.setWidthPercentage(100);
        insights.setSpacingAfter(6f);

        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(bg);
        cell.setBorderColor(BORDER);
        cell.setPaddingTop(15f);
        cell.setPaddingBottom(15f);
        cell.setPaddingLeft(18f);
        cell.setPaddingRight(18f);

        String mainResult;
        if (noData) {
            mainResult = tr(lang, "periodResultNoData");
        } else if (stats.balance > 0) {
            mainResult = tr(lang, "periodResultPositive") + " " + formatMoney(stats.balance);
        } else if (stats.balance < 0) {
            mainResult = tr(lang, "periodResultNegative") + " " + formatMoney(stats.balance);
        } else {
            mainResult = tr(lang, "periodResultNeutral");
        }

        Paragraph resultText = new Paragraph(mainResult, createFont(13.1f, Font.BOLD, accent));
        resultText.setSpacingAfter(8f);
        cell.addElement(resultText);

        if (noData) {
            cell.addElement(new Paragraph("- " + tr(lang, "noTransactionsInPeriod"), normalFont));
        } else {
            cell.addElement(new Paragraph("- " + tr(lang, "expenseRatio") + ": " + formatPercent(expenseRatio), normalFont));
            cell.addElement(new Paragraph("- " + tr(lang, "savingRate") + ": " + formatPercent(savingRate), normalFont));
            cell.addElement(new Paragraph("- " + tr(lang, "topExpenseCategory") + ": " + translateCategory(lang, stats.topExpenseCategory), normalFont));
            cell.addElement(new Paragraph("- " + tr(lang, "bestPeriod") + ": " + stats.bestPeriodLabel, normalFont));
            cell.addElement(new Paragraph("- " + tr(lang, "worstPeriod") + ": " + stats.worstPeriodLabel, normalFont));
        }

        insights.addCell(cell);
        document.add(insights);
    }

    // ==================================================
    // BLOCK 9 — RECOMMENDATIONS
    // ==================================================

    // ==================================================
    // BLOCK 10 — CELLS
    // ==================================================

    private PdfPCell createHeaderCell(String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(HEADER_PANEL);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setPaddingTop(8f);
        cell.setPaddingBottom(8f);
        cell.setPaddingLeft(8f);
        cell.setPaddingRight(8f);
        cell.setBorderColor(new Color(27, 63, 128));
        return cell;
    }

    private PdfPCell createLabelCell(String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setHorizontalAlignment(Element.ALIGN_LEFT);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setBackgroundColor(ROW_BG);
        cell.setBorderColor(BORDER);
        cell.setPaddingTop(7f);
        cell.setPaddingBottom(7f);
        cell.setPaddingLeft(9f);
        cell.setPaddingRight(9f);
        return cell;
    }

    private PdfPCell createBodyCell(String text, Font font, int align) {
        return createBodyCell(text, font, align, WHITE);
    }

    private PdfPCell createMoneyCell(String text, Font baseFont, int align, Color background, double value) {
        Color textColor = NAVY;

        if (value > 0) {
            textColor = GREEN;
        } else if (value < 0) {
            textColor = RED;
        }

        Font moneyFont = createFont(10, Font.BOLD, textColor);

        PdfPCell cell = new PdfPCell(new Phrase(text == null ? "-" : text, moneyFont));
        cell.setHorizontalAlignment(align);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setBackgroundColor(background);
        cell.setBorderColor(BORDER);
        cell.setPaddingTop(6.5f);
        cell.setPaddingBottom(6.5f);
        cell.setPaddingLeft(8f);
        cell.setPaddingRight(8f);

        return cell;
    }

    private PdfPCell createBodyCell(String text, Font font, int align, Color background) {
        PdfPCell cell = new PdfPCell(new Phrase(text == null ? "-" : text, font));
        cell.setHorizontalAlignment(align);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setBackgroundColor(background);
        cell.setBorderColor(BORDER);
        cell.setPaddingTop(6.5f);
        cell.setPaddingBottom(6.5f);
        cell.setPaddingLeft(8f);
        cell.setPaddingRight(8f);
        return cell;
    }

    // ==================================================
    // BLOCK 11 — FOOTER
    // ==================================================

    private class ReportPageEvent extends PdfPageEventHelper {
        private final String lang;

        private ReportPageEvent(String lang) {
            this.lang = lang;
        }

        @Override
        public void onStartPage(PdfWriter writer, Document document) {
            PdfContentByte cb = writer.getDirectContentUnder();
            Rectangle page = document.getPageSize();

            cb.setColorFill(PAGE_BG);
            cb.rectangle(0, 0, page.getWidth(), page.getHeight());
            cb.fill();
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            try {
                drawPageFooter(writer);
            } catch (Exception ignored) {
            }
        }

        private void drawPageFooter(PdfWriter writer) throws Exception {
            PdfContentByte cb = writer.getDirectContent();
            BaseFont baseFont = createBaseFont(false);

            cb.setColorStroke(new Color(218, 228, 244));
            cb.setLineWidth(0.8f);
            cb.moveTo(36, 32);
            cb.lineTo(PageSize.A4.getWidth() - 36, 32);
            cb.stroke();

            cb.beginText();
            cb.setFontAndSize(baseFont, 8);
            cb.setColorFill(MUTED);
            cb.showTextAligned(
                    Element.ALIGN_LEFT,
                    tr(lang, "generatedBy"),
                    36,
                    20,
                    0
            );
            cb.showTextAligned(
                    Element.ALIGN_RIGHT,
                    String.valueOf(writer.getPageNumber()),
                    PageSize.A4.getWidth() - 36,
                    20,
                    0
            );
            cb.endText();
        }
    }

    // ==================================================
    // BLOCK 12 — PERIOD CALCULATION
    // ==================================================

    private List<Transaction> filterTransactionsByPeriod(List<Transaction> transactions,
                                                         LocalDate from,
                                                         LocalDate to) {
        List<Transaction> result = new ArrayList<>();

        if (transactions == null) {
            return result;
        }

        for (Transaction transaction : transactions) {
            LocalDate date = getTransactionDate(transaction);

            if (date == null) {
                continue;
            }

            if (from != null && date.isBefore(from)) {
                continue;
            }

            if (to != null && date.isAfter(to)) {
                continue;
            }

            result.add(transaction);
        }

        return result;
    }

    private PeriodStats buildPeriodStats(List<Transaction> transactions, LocalDate from, LocalDate to) {
        PeriodStats stats = new PeriodStats();
        stats.periodLabel = buildPeriodLabel(from, to);
        stats.breakdownMode = chooseBreakdownMode(from, to, transactions);

        Map<LocalDate, BreakdownRow> rowMap = new TreeMap<>();
        Map<String, Double> expenseByCategory = new TreeMap<>();

        double income = 0;
        double expense = 0;
        double biggestExpense = 0;
        int transactionCount = 0;

        if (transactions != null) {
            for (Transaction transaction : transactions) {
                LocalDate date = getTransactionDate(transaction);

                if (date == null) {
                    continue;
                }

                double amount = getTransactionAmount(transaction);
                String type = getTransactionType(transaction);
                String category = getTransactionCategory(transaction);

                LocalDate bucketDate = getBucketDate(date, stats.breakdownMode);

                BreakdownRow row = rowMap.get(bucketDate);

                if (row == null) {
                    row = createBreakdownRow(bucketDate, stats.breakdownMode);
                    rowMap.put(bucketDate, row);
                }

                transactionCount++;

                if ("INCOME".equals(type)) {
                    income += amount;
                    row.income += amount;
                } else if ("EXPENSE".equals(type)) {
                    expense += amount;
                    row.expense += amount;

                    if (amount > biggestExpense) {
                        biggestExpense = amount;
                    }

                    Double currentCategoryExpense = expenseByCategory.get(category);
                    expenseByCategory.put(category, (currentCategoryExpense == null ? 0 : currentCategoryExpense) + amount);
                }
            }
        }

        for (BreakdownRow row : rowMap.values()) {
            row.balance = row.income - row.expense;
            stats.breakdownRows.add(row);
        }

        stats.income = income;
        stats.expense = expense;
        stats.balance = income - expense;
        stats.transactionCount = transactionCount;
        stats.biggestExpense = biggestExpense;

        long daysCount = countDaysForAverage(from, to, transactions);
        stats.averageExpensePerDay = daysCount > 0 ? expense / daysCount : 0;

        stats.topExpenseCategory = findTopCategory(expenseByCategory);
        stats.bestPeriodLabel = findBestPeriodLabel(stats.breakdownRows);
        stats.worstPeriodLabel = findWorstPeriodLabel(stats.breakdownRows);

        return stats;
    }

    private String chooseBreakdownMode(LocalDate from, LocalDate to, List<Transaction> transactions) {
        long days = countDaysForMode(from, to, transactions);

        if (days <= 31) {
            return "DAY";
        }

        if (days <= 730) {
            return "MONTH";
        }

        return "YEAR";
    }

    private long countDaysForMode(LocalDate from, LocalDate to, List<Transaction> transactions) {
        if (from != null && to != null && !to.isBefore(from)) {
            return ChronoUnit.DAYS.between(from, to) + 1;
        }

        LocalDate min = null;
        LocalDate max = null;

        if (transactions != null) {
            for (Transaction transaction : transactions) {
                LocalDate date = getTransactionDate(transaction);

                if (date == null) {
                    continue;
                }

                if (min == null || date.isBefore(min)) {
                    min = date;
                }

                if (max == null || date.isAfter(max)) {
                    max = date;
                }
            }
        }

        if (min != null && max != null) {
            return ChronoUnit.DAYS.between(min, max) + 1;
        }

        return 1;
    }

    private LocalDate getBucketDate(LocalDate date, String mode) {
        if ("YEAR".equals(mode)) {
            return date.withDayOfYear(1);
        }

        if ("MONTH".equals(mode)) {
            return date.withDayOfMonth(1);
        }

        return date;
    }

    private BreakdownRow createBreakdownRow(LocalDate bucketDate, String mode) {
        BreakdownRow row = new BreakdownRow();

        row.bucketDate = bucketDate;

        if ("YEAR".equals(mode)) {
            row.label = bucketDate.format(DateTimeFormatter.ofPattern("yyyy"));
            row.shortLabel = row.label;
            return row;
        }

        if ("MONTH".equals(mode)) {
            row.label = bucketDate.format(DateTimeFormatter.ofPattern("MM.yyyy"));
            row.shortLabel = bucketDate.format(DateTimeFormatter.ofPattern("MM.yy"));
            return row;
        }

        row.label = formatDate(bucketDate);
        row.shortLabel = formatDateShort(bucketDate);

        return row;
    }

    private long countDaysForAverage(LocalDate from, LocalDate to, List<Transaction> transactions) {
        if (from != null && to != null && !to.isBefore(from)) {
            return ChronoUnit.DAYS.between(from, to) + 1;
        }

        return countDaysForMode(from, to, transactions);
    }

    private String buildPeriodLabel(LocalDate from, LocalDate to) {
        if (from != null && to != null) {
            return formatDate(from) + " — " + formatDate(to);
        }

        if (from != null) {
            return formatDate(from) + " — ...";
        }

        if (to != null) {
            return "... — " + formatDate(to);
        }

        LocalDate today = LocalDate.now();
        return formatDate(today.withDayOfMonth(1)) + " — " + formatDate(today.withDayOfMonth(today.lengthOfMonth()));
    }

    private String findTopCategory(Map<String, Double> expenseByCategory) {
        if (expenseByCategory == null || expenseByCategory.isEmpty()) {
            return "-";
        }

        String bestCategory = "-";
        double bestValue = -1;

        for (Map.Entry<String, Double> entry : expenseByCategory.entrySet()) {
            if (entry.getValue() != null && entry.getValue() > bestValue) {
                bestValue = entry.getValue();
                bestCategory = entry.getKey();
            }
        }

        return bestCategory;
    }

    private String findBestPeriodLabel(List<BreakdownRow> rows) {
        if (rows == null || rows.isEmpty()) {
            return "-";
        }

        BreakdownRow best = null;

        for (BreakdownRow row : rows) {
            if (best == null || row.balance > best.balance) {
                best = row;
            }
        }

        return best == null ? "-" : best.label + " (" + formatMoney(best.balance) + ")";
    }

    private String findWorstPeriodLabel(List<BreakdownRow> rows) {
        if (rows == null || rows.isEmpty()) {
            return "-";
        }

        BreakdownRow worst = null;

        for (BreakdownRow row : rows) {
            if (worst == null || row.balance < worst.balance) {
                worst = row;
            }
        }

        return worst == null ? "-" : worst.label + " (" + formatMoney(worst.balance) + ")";
    }

    private LocalDate getTransactionDate(Transaction transaction) {
        if (transaction == null || transaction.getDate() == null) {
            return null;
        }

        Object value = transaction.getDate();

        if (value instanceof LocalDate) {
            return (LocalDate) value;
        }

        try {
            return LocalDate.parse(String.valueOf(value));
        } catch (Exception e) {
            return null;
        }
    }

    private double getTransactionAmount(Transaction transaction) {
        if (transaction == null) {
            return 0;
        }

        try {
            return Math.abs(transaction.getAmount());
        } catch (Exception e) {
            return 0;
        }
    }

    private String getTransactionType(Transaction transaction) {
        if (transaction == null || transaction.getType() == null) {
            return "";
        }

        return String.valueOf(transaction.getType()).trim().toUpperCase();
    }

    private String getTransactionCategory(Transaction transaction) {
        if (transaction == null || transaction.getCategory() == null) {
            return "-";
        }

        return String.valueOf(transaction.getCategory()).trim().toUpperCase();
    }

    // ==================================================
    // BLOCK 13 — HELPERS / TRANSLATIONS / FONTS
    // ==================================================

    private String translateCategory(String lang, String category) {
        if (category == null || category.trim().isEmpty() || category.equals("-")) {
            return "-";
        }

        String safeLang = normalizeLang(lang);
        String key = category.trim().toUpperCase();

        if (safeLang.equals("de")) {
            switch (key) {
                case "FOOD": return "Lebensmittel";
                case "TRANSPORT": return "Transport";
                case "RENT": return "Miete";
                case "SALARY": return "Gehalt";
                case "FREELANCE": return "Freelance";
                case "ENTERTAINMENT": return "Unterhaltung";
                case "SHOPPING": return "Einkäufe";
                case "HEALTH": return "Gesundheit";
                case "EDUCATION": return "Bildung";
                case "TRAVEL": return "Reisen";
                case "OTHER": return "Sonstiges";
            }
        }

        if (safeLang.equals("en")) {
            switch (key) {
                case "FOOD": return "Food";
                case "TRANSPORT": return "Transport";
                case "RENT": return "Rent";
                case "SALARY": return "Salary";
                case "FREELANCE": return "Freelance";
                case "ENTERTAINMENT": return "Entertainment";
                case "SHOPPING": return "Shopping";
                case "HEALTH": return "Health";
                case "EDUCATION": return "Education";
                case "TRAVEL": return "Travel";
                case "OTHER": return "Other";
            }
        }

        if (safeLang.equals("uk")) {
            switch (key) {
                case "FOOD": return "Їжа";
                case "TRANSPORT": return "Транспорт";
                case "RENT": return "Оренда";
                case "SALARY": return "Зарплата";
                case "FREELANCE": return "Фриланс";
                case "ENTERTAINMENT": return "Розваги";
                case "SHOPPING": return "Покупки";
                case "HEALTH": return "Здоров'я";
                case "EDUCATION": return "Освіта";
                case "TRAVEL": return "Подорожі";
                case "OTHER": return "Інше";
            }
        }

        switch (key) {
            case "FOOD": return "Еда";
            case "TRANSPORT": return "Транспорт";
            case "RENT": return "Аренда";
            case "SALARY": return "Зарплата";
            case "FREELANCE": return "Фриланс";
            case "ENTERTAINMENT": return "Развлечения";
            case "SHOPPING": return "Покупки";
            case "HEALTH": return "Здоровье";
            case "EDUCATION": return "Образование";
            case "TRAVEL": return "Путешествия";
            case "OTHER": return "Другое";
        }

        return category;
    }


    private String tr(String lang, String key) {
        String safeLang = normalizeLang(lang);

        if (safeLang.equals("de")) {
            switch (key) {
                case "reportTitle": return "Smart Finance Tracker Bericht";
                case "user": return "Benutzer";
                case "created": return "Erstellt";
                case "reportType": return "Berichtstyp";
                case "period": return "Zeitraum";
                case "periodFinanceAnalytics": return "Finanzanalyse für den Zeitraum";
                case "executiveSummary": return "Kurzfassung";
                case "summaryNote": return "Dieser Bericht zeigt eine strukturierte Analyse der Einnahmen, Ausgaben und Ergebnisse für den ausgewählten Zeitraum.";

                case "sectionPeriodOverview": return "Überblick über den Zeitraum";
                case "sectionPeriodDetails": return "Details zum Zeitraum";
                case "sectionDailyBreakdown": return "Tägliche Aufschlüsselung";
                case "sectionMonthlyBreakdown": return "Monatliche Aufschlüsselung";
                case "sectionYearlyBreakdown": return "Jährliche Aufschlüsselung";
                case "sectionInsights": return "Finanzielle Analyse";
                case "sectionRecommendations": return "Empfehlungen";

                case "periodIncome": return "Einnahmen im Zeitraum";
                case "periodExpense": return "Ausgaben im Zeitraum";
                case "periodBalance": return "Saldo im Zeitraum";
                case "periodIncomeDescription": return "Alle Einnahmen im Zeitraum";
                case "periodExpenseDescription": return "Alle Ausgaben im Zeitraum";
                case "periodBalanceDescription": return "Einnahmen minus Ausgaben";

                case "income": return "Einnahmen";
                case "expense": return "Ausgaben";
                case "balance": return "Saldo";
                case "day": return "Tag";
                case "month": return "Monat";
                case "year": return "Jahr";

                case "operationsCount": return "Anzahl der Operationen";
                case "averageExpensePerDay": return "Durchschnittliche Ausgaben pro Tag";
                case "biggestExpense": return "Größte Ausgabe";
                case "topExpenseCategory": return "Teuerste Kategorie";
                case "bestPeriod": return "Bester Zeitraum";
                case "worstPeriod": return "Schlechtester Zeitraum";

                case "statusPositive": return "Die finanzielle Situation im Zeitraum ist positiv. Die Einnahmen sind höher als die Ausgaben.";
                case "statusNegative": return "Die finanzielle Situation im Zeitraum ist negativ. Die Ausgaben sind höher als die Einnahmen.";
                case "statusNeutral": return "Die finanzielle Situation im Zeitraum ist ausgeglichen.";
                case "statusNoTransactions": return "Für diesen Zeitraum wurden keine Operationen gefunden.";
                case "expenseRatio": return "Ausgabenquote";
                case "savingRate": return "Sparquote";
                case "automaticAnalysis": return "Automatische Analyse";
                case "resultPositive": return "Ergebnis: positiver Saldo. Die Einnahmen sind höher als die Ausgaben.";
                case "resultNegative": return "Ergebnis: negativer Saldo. Die Ausgaben sollten überprüft werden.";
                case "resultNeutral": return "Ergebnis: neutraler Saldo. Einnahmen und Ausgaben sind gleich.";
                case "noTransactionsInPeriod": return "Keine Operationen im ausgewählten Zeitraum.";

                case "recommendationTitle": return "Empfehlung";
                case "recommendationNoData": return "Es gibt zu wenige Daten für eine Empfehlung.";
                case "recommendationHighExpense": return "Die Ausgaben sind sehr hoch im Verhältnis zu den Einnahmen. Prüfe die größten Ausgaben und setze ein Limit.";
                case "recommendationNegative": return "Der Zeitraum endet mit einem negativen Saldo. Reduziere variable Ausgaben und prüfe unnötige Kosten.";
                case "recommendationPositive": return "Der Zeitraum sieht stabil aus. Versuche weiterhin, einen Teil der Einnahmen zu sparen.";

                case "noChartData": return "Keine Diagrammdaten verfügbar.";
                case "noBreakdownData": return "Keine Daten verfügbar.";
                case "generatedBy": return "Erstellt mit Smart Finance Tracker";

                case "sectionPeriodResult": return "Ergebnis des Zeitraums";
                case "periodResultTitle": return "Hauptergebnis";
                case "periodResultNoData": return "Für den ausgewählten Zeitraum gibt es zu wenig Daten für eine Analyse.";
                case "periodResultPositive": return "Der Zeitraum endet mit einem positiven Ergebnis:";
                case "periodResultNegative": return "Der Zeitraum endet mit einem negativen Ergebnis:";
                case "periodResultNeutral": return "Der Zeitraum endet ohne Unterschied zwischen Einnahmen und Ausgaben.";
            }
        }

        if (safeLang.equals("en")) {
            switch (key) {
                case "reportTitle": return "Smart Finance Tracker Report";
                case "user": return "User";
                case "created": return "Created";
                case "reportType": return "Report type";
                case "period": return "Period";
                case "periodFinanceAnalytics": return "Period Finance Analytics";
                case "executiveSummary": return "Executive Summary";
                case "summaryNote": return "This report shows a structured analysis of income, expenses and results for the selected period.";

                case "sectionPeriodOverview": return "Period Overview";
                case "sectionPeriodDetails": return "Period Details";
                case "sectionDailyBreakdown": return "Daily Breakdown";
                case "sectionMonthlyBreakdown": return "Monthly Breakdown";
                case "sectionYearlyBreakdown": return "Yearly Breakdown";
                case "sectionInsights": return "Financial Insights";
                case "sectionRecommendations": return "Recommendations";

                case "periodIncome": return "Income for period";
                case "periodExpense": return "Expense for period";
                case "periodBalance": return "Balance for period";
                case "periodIncomeDescription": return "All income in period";
                case "periodExpenseDescription": return "All expenses in period";
                case "periodBalanceDescription": return "Income minus expenses";

                case "income": return "Income";
                case "expense": return "Expense";
                case "balance": return "Balance";
                case "day": return "Day";
                case "month": return "Month";
                case "year": return "Year";

                case "operationsCount": return "Operations count";
                case "averageExpensePerDay": return "Average expense per day";
                case "biggestExpense": return "Biggest expense";
                case "topExpenseCategory": return "Top expense category";
                case "bestPeriod": return "Best period";
                case "worstPeriod": return "Worst period";

                case "statusPositive": return "The financial result for this period is positive. Income is higher than expenses.";
                case "statusNegative": return "The financial result for this period is negative. Expenses are higher than income.";
                case "statusNeutral": return "The financial result for this period is neutral.";
                case "statusNoTransactions": return "No operations were found for this period.";
                case "expenseRatio": return "Expense ratio";
                case "savingRate": return "Saving rate";
                case "automaticAnalysis": return "Automatic Analysis";
                case "resultPositive": return "Result: positive balance. Income is higher than expenses.";
                case "resultNegative": return "Result: negative balance. Expenses should be reviewed.";
                case "resultNeutral": return "Result: neutral balance. Income and expenses are equal.";
                case "noTransactionsInPeriod": return "No operations in the selected period.";

                case "recommendationTitle": return "Recommendation";
                case "recommendationNoData": return "There is not enough data for a recommendation.";
                case "recommendationHighExpense": return "Expenses are very high compared to income. Review the biggest expenses and set limits.";
                case "recommendationNegative": return "The period ends with a negative balance. Reduce variable expenses and check unnecessary costs.";
                case "recommendationPositive": return "The period looks stable. Continue saving part of your income.";

                case "noChartData": return "No chart data available.";
                case "noBreakdownData": return "No breakdown data available.";
                case "generatedBy": return "Generated by Smart Finance Tracker";

                case "sectionPeriodResult": return "Period Result";
                case "periodResultTitle": return "Main conclusion";
                case "periodResultNoData": return "There is not enough data for analysis in the selected period.";
                case "periodResultPositive": return "The period ended with a positive result:";
                case "periodResultNegative": return "The period ended with a negative result:";
                case "periodResultNeutral": return "The period ended with no difference between income and expenses.";
            }
        }

        if (safeLang.equals("uk")) {
            switch (key) {
                case "reportTitle": return "Звіт Smart Finance Tracker";
                case "user": return "Користувач";
                case "created": return "Створено";
                case "reportType": return "Тип звіту";
                case "period": return "Період";
                case "periodFinanceAnalytics": return "Фінансова аналітика за період";
                case "executiveSummary": return "Коротке резюме";
                case "summaryNote": return "Цей звіт показує структурований аналіз доходів, витрат і результату за вибраний період.";

                case "sectionPeriodOverview": return "Огляд періоду";
                case "sectionPeriodDetails": return "Деталі періоду";
                case "sectionDailyBreakdown": return "Розбивка за днями";
                case "sectionMonthlyBreakdown": return "Розбивка за місяцями";
                case "sectionYearlyBreakdown": return "Розбивка за роками";
                case "sectionInsights": return "Фінансовий аналіз";
                case "sectionRecommendations": return "Рекомендації";

                case "periodIncome": return "Дохід за період";
                case "periodExpense": return "Витрати за період";
                case "periodBalance": return "Баланс за період";
                case "periodIncomeDescription": return "Усі доходи за період";
                case "periodExpenseDescription": return "Усі витрати за період";
                case "periodBalanceDescription": return "Дохід мінус витрати";

                case "income": return "Дохід";
                case "expense": return "Витрати";
                case "balance": return "Баланс";
                case "day": return "День";
                case "month": return "Місяць";
                case "year": return "Рік";

                case "operationsCount": return "Кількість операцій";
                case "averageExpensePerDay": return "Середні витрати на день";
                case "biggestExpense": return "Найбільша витрата";
                case "topExpenseCategory": return "Найдорожча категорія";
                case "bestPeriod": return "Найкращий період";
                case "worstPeriod": return "Найгірший період";

                case "statusPositive": return "Фінансовий результат за період позитивний. Доходи вищі за витрати.";
                case "statusNegative": return "Фінансовий результат за період негативний. Витрати вищі за доходи.";
                case "statusNeutral": return "Фінансовий результат за період нейтральний.";
                case "statusNoTransactions": return "За цей період не знайдено операцій.";
                case "expenseRatio": return "Частка витрат";
                case "savingRate": return "Рівень накопичень";
                case "automaticAnalysis": return "Автоматичний аналіз";
                case "resultPositive": return "Результат: позитивний баланс. Доходи вищі за витрати.";
                case "resultNegative": return "Результат: негативний баланс. Варто переглянути витрати.";
                case "resultNeutral": return "Результат: нейтральний баланс. Доходи та витрати рівні.";
                case "noTransactionsInPeriod": return "Немає операцій за вибраний період.";

                case "recommendationTitle": return "Рекомендація";
                case "recommendationNoData": return "Недостатньо даних для рекомендації.";
                case "recommendationHighExpense": return "Витрати занадто високі відносно доходів. Перевірте найбільші витрати та встановіть ліміти.";
                case "recommendationNegative": return "Період завершується з негативним балансом. Скоротіть змінні витрати та перевірте необов'язкові покупки.";
                case "recommendationPositive": return "Період виглядає стабільно. Продовжуйте відкладати частину доходу.";

                case "noChartData": return "Немає даних для графіка.";
                case "noBreakdownData": return "Немає даних для розбивки.";
                case "generatedBy": return "Створено в Smart Finance Tracker";

                case "sectionPeriodResult": return "Підсумок періоду";
                case "periodResultTitle": return "Головний висновок";
                case "periodResultNoData": return "За вибраний період недостатньо даних для аналізу.";
                case "periodResultPositive": return "Період завершено з позитивним результатом:";
                case "periodResultNegative": return "Період завершено з негативним результатом:";
                case "periodResultNeutral": return "Період завершено без різниці між доходами та витратами.";
            }
        }

        switch (key) {
            case "reportTitle": return "Отчёт Smart Finance Tracker";
            case "user": return "Пользователь";
            case "created": return "Создано";
            case "reportType": return "Тип отчёта";
            case "period": return "Период";
            case "periodFinanceAnalytics": return "Финансовая аналитика за период";
            case "executiveSummary": return "Краткое резюме";
            case "summaryNote": return "Этот отчёт показывает структурированный анализ доходов, расходов и результата за выбранный период.";

            case "sectionPeriodOverview": return "Обзор периода";
            case "sectionPeriodDetails": return "Детали периода";
            case "sectionDailyBreakdown": return "Разбивка по дням";
            case "sectionMonthlyBreakdown": return "Разбивка по месяцам";
            case "sectionYearlyBreakdown": return "Разбивка по годам";
            case "sectionInsights": return "Финансовый анализ";
            case "sectionRecommendations": return "Рекомендации";

            case "periodIncome": return "Доход за период";
            case "periodExpense": return "Расход за период";
            case "periodBalance": return "Баланс за период";
            case "periodIncomeDescription": return "Все доходы за период";
            case "periodExpenseDescription": return "Все расходы за период";
            case "periodBalanceDescription": return "Доход минус расход";

            case "income": return "Доход";
            case "expense": return "Расход";
            case "balance": return "Баланс";
            case "day": return "День";
            case "month": return "Месяц";
            case "year": return "Год";

            case "operationsCount": return "Количество операций";
            case "averageExpensePerDay": return "Средний расход в день";
            case "biggestExpense": return "Самая большая трата";
            case "topExpenseCategory": return "Самая дорогая категория";
            case "bestPeriod": return "Лучший период";
            case "worstPeriod": return "Худший период";

            case "statusPositive": return "Финансовый результат за период положительный. Доходы выше расходов.";
            case "statusNegative": return "Финансовый результат за период отрицательный. Расходы выше доходов.";
            case "statusNeutral": return "Финансовый результат за период нейтральный.";
            case "statusNoTransactions": return "За этот период не найдено операций.";
            case "expenseRatio": return "Доля расходов";
            case "savingRate": return "Уровень накоплений";
            case "automaticAnalysis": return "Автоматический анализ";
            case "resultPositive": return "Результат: положительный баланс. Доходы выше расходов.";
            case "resultNegative": return "Результат: отрицательный баланс. Расходы стоит пересмотреть.";
            case "resultNeutral": return "Результат: нейтральный баланс. Доходы и расходы равны.";
            case "noTransactionsInPeriod": return "Нет операций за выбранный период.";

            case "recommendationTitle": return "Рекомендация";
            case "recommendationNoData": return "Недостаточно данных для рекомендации.";
            case "recommendationHighExpense": return "Расходы слишком высокие относительно доходов. Проверьте самые крупные траты и установите лимиты.";
            case "recommendationNegative": return "Период закрывается с отрицательным балансом. Сократите переменные расходы и проверьте необязательные траты.";
            case "recommendationPositive": return "Период выглядит стабильно. Продолжайте откладывать часть дохода.";

            case "noChartData": return "Нет данных для графика.";
            case "noBreakdownData": return "Нет данных для разбивки.";
            case "generatedBy": return "Создано в Smart Finance Tracker";

            case "sectionPeriodResult": return "Итог периода";
            case "periodResultTitle": return "Главный вывод";
            case "periodResultNoData": return "За выбранный период недостаточно данных для анализа.";
            case "periodResultPositive": return "Период завершён с положительным результатом:";
            case "periodResultNegative": return "Период завершён с отрицательным результатом:";
            case "periodResultNeutral": return "Период завершён без разницы между доходами и расходами.";
        }

        return key;
    }

    private String normalizeLang(String lang) {
        if (lang == null || lang.isBlank()) {
            return "ru";
        }

        String value = lang.trim().toLowerCase();

        if (value.equals("de") || value.startsWith("deutsch")) {
            return "de";
        }

        if (value.equals("en") || value.startsWith("english")) {
            return "en";
        }

        if (
                value.equals("uk")
                        || value.equals("ua")
                        || value.startsWith("укра")
                        || value.startsWith("ukrain")
        ) {
            return "uk";
        }

        return "ru";
    }

    private LocalDate parseDateOrNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }

        try {
            return LocalDate.parse(value.trim());
        } catch (Exception e) {
            return null;
        }
    }

    private String formatDate(LocalDate date) {
        if (date == null) {
            return "-";
        }

        return date.format(DateTimeFormatter.ofPattern("dd.MM.yyyy"));
    }

    private static String formatDateShort(LocalDate date) {
        if (date == null) {
            return "-";
        }

        return date.format(DateTimeFormatter.ofPattern("dd.MM"));
    }

    private String formatMoney(double value) {
        return String.format(Locale.GERMANY, "%,.2f €", value);
    }

    private String formatPercent(double value) {
        return String.format(Locale.GERMANY, "%.1f%%", value);
    }

    private double safe(double value) {
        if (Double.isNaN(value) || Double.isInfinite(value)) {
            return 0;
        }

        return value;
    }

    private Font createFont(float size, int style, Color color) {
        try {
            return new Font(createBaseFont(style == Font.BOLD), size, style, color);
        } catch (Exception e) {
            return new Font(Font.HELVETICA, size, style, color);
        }
    }

    private BaseFont createBaseFont(boolean bold) throws Exception {
        String[] fontCandidates = bold
                ? new String[]{
                "C:/Windows/Fonts/arialbd.ttf",
                "C:/Windows/Fonts/segoeuib.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
        }
                : new String[]{
                "C:/Windows/Fonts/arial.ttf",
                "C:/Windows/Fonts/segoeui.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
        };

        for (String path : fontCandidates) {
            if (Files.exists(Path.of(path))) {
                return BaseFont.createFont(path, BaseFont.IDENTITY_H, BaseFont.EMBEDDED);
            }
        }

        return BaseFont.createFont(BaseFont.HELVETICA, BaseFont.WINANSI, BaseFont.NOT_EMBEDDED);
    }

    // ==================================================
    // BLOCK 14 — SMALL DATA CLASSES
    // ==================================================

    private static class PeriodStats {
        String periodLabel = "-";
        String breakdownMode = "DAY";

        double income = 0;
        double expense = 0;
        double balance = 0;

        int transactionCount = 0;

        double averageExpensePerDay = 0;
        double biggestExpense = 0;

        String topExpenseCategory = "-";
        String bestPeriodLabel = "-";
        String worstPeriodLabel = "-";

        List<BreakdownRow> breakdownRows = new ArrayList<>();
    }

    private static class BreakdownRow {
        LocalDate bucketDate;
        String label = "-";
        String shortLabel = "-";

        double income = 0;
        double expense = 0;
        double balance = 0;
    }
}
