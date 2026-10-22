import javax.swing.*;
import javax.swing.border.EmptyBorder;
import java.awt.*;
import java.awt.event.*;
import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

public class FloodLense2 {
    private JFrame frame;
    private JPanel mapCanvas;
    private Map<String, LocationData> locations;
    private ArrayList<FloodReport> reports;

    // Loaded from images.json — structure: locationName -> { risk -> imagePath }
    private Map<String, Map<String, String>> imageMap = new HashMap<>();

    private final Color COLOR_BG = new Color(44, 62, 80);
    private final Color COLOR_PANEL = new Color(52, 73, 94);
    private final Color COLOR_HIGH = new Color(231, 76, 60);
    private final Color COLOR_MEDIUM = new Color(243, 156, 18);
    private final Color COLOR_LOW = new Color(39, 174, 96);

    public FloodLense2() {
        reports = new ArrayList<>();
        loadImageMap("images.json");
        initializeLocations();
        setupUI();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Minimal JSON parser — no external libraries needed
    // Handles the exact structure of images.json
    // ─────────────────────────────────────────────────────────────────────────
    private void loadImageMap(String jsonPath) {
        try {
            String raw = new String(Files.readAllBytes(Paths.get(jsonPath))).trim();

            // Strip outer braces
            raw = raw.substring(1, raw.lastIndexOf('}')).trim();

            // Split by top-level location blocks: "Location Name": { ... }
            // We walk character-by-character to split correctly on nested braces
            int i = 0;
            while (i < raw.length()) {
                // Find opening quote of location name
                int nameStart = raw.indexOf('"', i);
                if (nameStart == -1)
                    break;
                int nameEnd = raw.indexOf('"', nameStart + 1);
                String locName = raw.substring(nameStart + 1, nameEnd);

                // Find the inner object { ... }
                int braceOpen = raw.indexOf('{', nameEnd);
                int braceClose = raw.indexOf('}', braceOpen);
                String inner = raw.substring(braceOpen + 1, braceClose).trim();

                // Parse inner pairs: "Low": "path", "Medium": "path", "High": "path"
                Map<String, String> riskMap = new HashMap<>();
                String[] pairs = inner.split(",");
                for (String pair : pairs) {
                    String[] kv = pair.split(":");
                    if (kv.length < 2)
                        continue;
                    String key = kv[0].trim().replaceAll("\"", "");
                    String val = kv[1].trim().replaceAll("\"", "");
                    riskMap.put(key, val);
                }

                imageMap.put(locName, riskMap);
                i = braceClose + 1;
            }

            System.out.println("Loaded images.json — " + imageMap.size() + " locations.");
        } catch (IOException e) {
            System.err.println("Could not load images.json: " + e.getMessage());
        }
    }

    private String getImagePath(String locName, String risk) {
        if (imageMap.containsKey(locName) && imageMap.get(locName).containsKey(risk))
            return imageMap.get(locName).get(risk);
        return ""; // no path found → show placeholder
    }
    // ─────────────────────────────────────────────────────────────────────────

    private void initializeLocations() {
        locations = new HashMap<>();
        String[] names = {
                "Nepo Mall", "Universidad de Dagupan", "University of Pangasinan",
                "SM Dagupan", "AB Fernandez Ave", "Perez Blvd",
                "Rizal Street", "Arellano Street", "Pantal Road",
                "Galvan Street", "CSI Square", "Burgos Street",
                "Jovellanos Street", "Zamora Street", "Gomez Street"
        };
        int[][] gridPositions = {
                { 0, 0 }, { 1, 0 }, { 2, 0 },
                { 0, 1 }, { 1, 1 }, { 2, 1 },
                { 0, 2 }, { 1, 2 }, { 2, 2 },
                { 0, 3 }, { 1, 3 }, { 2, 3 },
                { 0, 4 }, { 1, 4 }, { 2, 4 }
        };
        for (int i = 0; i < names.length; i++)
            locations.put(names[i], new LocationData("Low", gridPositions[i][0], gridPositions[i][1]));
    }

    private void setupUI() {
        frame = new JFrame("FloodLense");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setSize(1200, 800);
        frame.setMinimumSize(new Dimension(600, 500));
        frame.setLayout(new BorderLayout());

        JLabel title = new JLabel("FLOOD LENSE", SwingConstants.CENTER);
        title.setFont(new Font("Arial", Font.BOLD, 24));
        title.setOpaque(true);
        title.setBackground(COLOR_BG);
        title.setForeground(Color.WHITE);
        title.setBorder(new EmptyBorder(15, 0, 15, 0));
        frame.add(title, BorderLayout.NORTH);

        JPanel leftPanel = new JPanel();
        leftPanel.setPreferredSize(new Dimension(220, 0));
        leftPanel.setBackground(COLOR_PANEL);
        leftPanel.setLayout(new GridBagLayout());

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.fill = GridBagConstraints.HORIZONTAL;
        gbc.gridx = 0;
        gbc.insets = new Insets(5, 10, 5, 10);

        gbc.gridy = 0;
        JLabel legendTitle = new JLabel("Flood Risk Levels", SwingConstants.CENTER);
        legendTitle.setForeground(Color.WHITE);
        legendTitle.setFont(new Font("Arial", Font.BOLD, 14));
        leftPanel.add(legendTitle, gbc);

        gbc.gridy = 1;
        addLegendItem(leftPanel, "High Risk", COLOR_HIGH, gbc);
        gbc.gridy = 2;
        addLegendItem(leftPanel, "Medium Risk", COLOR_MEDIUM, gbc);
        gbc.gridy = 3;
        addLegendItem(leftPanel, "Low Risk", COLOR_LOW, gbc);

        gbc.insets = new Insets(15, 10, 5, 10);
        gbc.gridy = 4;
        JButton reportBtn = createStyledButton("Report Flooding", new Color(52, 152, 219));
        reportBtn.addActionListener(e -> showReportDialog());
        leftPanel.add(reportBtn, gbc);

        gbc.insets = new Insets(5, 10, 5, 10);
        gbc.gridy = 5;
        JButton viewBtn = createStyledButton("View Reports", new Color(230, 126, 34));
        viewBtn.addActionListener(e -> showReportsDialog());
        leftPanel.add(viewBtn, gbc);

        gbc.gridy = 6;
        JButton safeBtn = createStyledButton("Safe Areas", new Color(155, 89, 182));
        safeBtn.addActionListener(e -> showSafeAreasDialog());
        leftPanel.add(safeBtn, gbc);

        gbc.gridy = 7;
        gbc.weighty = 1.0;
        leftPanel.add(new JLabel(""), gbc);

        frame.add(leftPanel, BorderLayout.WEST);

        mapCanvas = new JPanel() {
            @Override
            protected void paintComponent(Graphics g) {
                super.paintComponent(g);
                drawMap(g);
            }
        };
        mapCanvas.setBackground(new Color(238, 232, 232));
        mapCanvas.addMouseListener(new MouseAdapter() {
            @Override
            public void mouseClicked(MouseEvent e) {
                int width = mapCanvas.getWidth();
                int height = mapCanvas.getHeight();
                for (Map.Entry<String, LocationData> entry : locations.entrySet()) {
                    LocationData loc = entry.getValue();
                    int x = (int) (width * (0.25 + loc.gridX * 0.25));
                    int y = (int) (height * (0.20 + loc.gridY * 0.15));
                    if (e.getX() >= x - 80 && e.getX() <= x + 80 &&
                            e.getY() >= y - 20 && e.getY() <= y + 20) {
                        showLocationInfo(entry.getKey());
                    }
                }
            }
        });

        frame.add(mapCanvas, BorderLayout.CENTER);
        frame.setLocationRelativeTo(null);
        frame.setVisible(true);
    }

    private void drawMap(Graphics g) {
        Graphics2D g2 = (Graphics2D) g;
        g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

        int width = mapCanvas.getWidth(), height = mapCanvas.getHeight();
        g2.setColor(COLOR_BG);
        g2.setFont(new Font("Arial", Font.BOLD, Math.max(16, width / 40)));

        String mapTitle = "DAGUPAN CITY";
        FontMetrics fmTitle = g2.getFontMetrics();
        g2.drawString(mapTitle, (width - fmTitle.stringWidth(mapTitle)) / 2, 40);

        for (Map.Entry<String, LocationData> entry : locations.entrySet()) {
            LocationData data = entry.getValue();
            Color boxColor = data.risk.equals("High") ? COLOR_HIGH
                    : data.risk.equals("Medium") ? COLOR_MEDIUM : COLOR_LOW;

            int x = (int) (width * (0.25 + data.gridX * 0.25));
            int y = (int) (height * (0.20 + data.gridY * 0.15));

            g2.setColor(boxColor);
            g2.fillRoundRect(x - 80, y - 20, 160, 40, 10, 10);
            g2.setColor(new Color(44, 62, 80));
            g2.drawRoundRect(x - 80, y - 20, 160, 40, 10, 10);

            g2.setColor(Color.WHITE);
            g2.setFont(new Font("Arial", Font.BOLD, 12));
            FontMetrics fm = g2.getFontMetrics();
            int tx = x - (fm.stringWidth(entry.getKey()) / 2);
            int ty = y + (fm.getAscent() / 2) - 2;
            g2.drawString(entry.getKey(), tx, ty);
        }
    }

    private void showLocationInfo(String locName) {
        LocationData data = locations.get(locName);
        String imagePath = getImagePath(locName, data.risk);

        JDialog dialog = new JDialog(frame, locName + " — Flood Status", true);
        dialog.setLayout(new BorderLayout());
        dialog.setBackground(COLOR_BG);

        // ── Image display ────────────────────────────────────────────────────
        JLabel imageLabel = new JLabel();
        imageLabel.setHorizontalAlignment(SwingConstants.CENTER);
        imageLabel.setPreferredSize(new Dimension(500, 320));
        imageLabel.setBackground(COLOR_BG);
        imageLabel.setOpaque(true);

        File imgFile = new File(imagePath);
        if (!imagePath.isEmpty() && imgFile.exists()) {
            ImageIcon raw = new ImageIcon(imagePath);
            Image scaled = raw.getImage().getScaledInstance(500, 320, Image.SCALE_SMOOTH);
            imageLabel.setIcon(new ImageIcon(scaled));
        } else {
            String hint = imagePath.isEmpty()
                    ? "No entry found in images.json<br>for <b>" + locName + " | " + data.risk + "</b>"
                    : "File not found:<br><b>" + imagePath + "</b>";
            imageLabel.setText("<html><center><br><br>"
                    + "<font color='#aaaaaa' size='4'>[ No image ]</font><br><br>"
                    + "<font color='#888888'>" + hint + "</font>"
                    + "</center></html>");
        }

        dialog.add(imageLabel, BorderLayout.CENTER);

        // ── Bottom bar ───────────────────────────────────────────────────────
        JPanel bottomPanel = new JPanel(new BorderLayout());
        bottomPanel.setBackground(COLOR_PANEL);
        bottomPanel.setBorder(new EmptyBorder(8, 12, 8, 10));

        JPanel infoSide = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 0));
        infoSide.setBackground(COLOR_PANEL);

        JLabel nameLabel = new JLabel(locName);
        nameLabel.setForeground(Color.WHITE);
        nameLabel.setFont(new Font("Arial", Font.BOLD, 13));

        Color riskColor = data.risk.equals("High") ? COLOR_HIGH
                : data.risk.equals("Medium") ? COLOR_MEDIUM : COLOR_LOW;
        JLabel riskBadge = new JLabel("  " + data.risk.toUpperCase() + " RISK  ");
        riskBadge.setOpaque(true);
        riskBadge.setBackground(riskColor);
        riskBadge.setForeground(Color.WHITE);
        riskBadge.setFont(new Font("Arial", Font.BOLD, 12));
        riskBadge.setBorder(BorderFactory.createEmptyBorder(3, 6, 3, 6));

        infoSide.add(nameLabel);
        infoSide.add(riskBadge);

        JButton closeBtn = createStyledButton("Close", new Color(80, 100, 120));
        closeBtn.setPreferredSize(new Dimension(80, 30));
        closeBtn.addActionListener(e -> dialog.dispose());

        bottomPanel.add(infoSide, BorderLayout.CENTER);
        bottomPanel.add(closeBtn, BorderLayout.EAST);
        dialog.add(bottomPanel, BorderLayout.SOUTH);

        dialog.pack();
        dialog.setLocationRelativeTo(frame);
        dialog.setVisible(true);
    }

    private void showReportDialog() {
        JDialog dialog = new JDialog(frame, "Report Flooding", true);
        dialog.setSize(400, 550);

        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBorder(new EmptyBorder(20, 20, 20, 20));
        panel.setBackground(COLOR_PANEL);

        JComboBox<String> locCombo = new JComboBox<>(locations.keySet().toArray(new String[0]));
        JComboBox<String> sevCombo = new JComboBox<>(new String[] { "Low", "Medium", "High" });
        JTextArea waterLvl = new JTextArea(3, 20);
        JTextArea routes = new JTextArea(3, 20);

        addComponent(panel, "Location:", locCombo);
        addComponent(panel, "Severity:", sevCombo);
        addComponent(panel, "Water Level:", new JScrollPane(waterLvl));
        addComponent(panel, "Alternative Routes:", new JScrollPane(routes));

        JButton submit = new JButton("SUBMIT REPORT");
        submit.setAlignmentX(Component.CENTER_ALIGNMENT);
        submit.setBackground(COLOR_HIGH);
        submit.setForeground(Color.WHITE);
        submit.addActionListener(e -> {
            String loc = (String) locCombo.getSelectedItem();
            String sev = (String) sevCombo.getSelectedItem();
            locations.get(loc).risk = sev;
            reports.add(new FloodReport(loc, sev, waterLvl.getText(), routes.getText(),
                    LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))));
            mapCanvas.repaint();
            JOptionPane.showMessageDialog(dialog, "Success! Report submitted for " + loc);
            dialog.dispose();
        });

        panel.add(Box.createVerticalStrut(10));
        panel.add(submit);
        dialog.add(panel);
        dialog.setLocationRelativeTo(frame);
        dialog.setVisible(true);
    }

    private void showReportsDialog() {
        JDialog dialog = new JDialog(frame, "Flood Reports", true);
        dialog.setSize(500, 450);
        dialog.setLayout(new BorderLayout());

        JTextArea area = new JTextArea();
        area.setEditable(false);
        area.setBackground(COLOR_BG);
        area.setForeground(Color.WHITE);
        area.setFont(new Font("Monospaced", Font.PLAIN, 12));
        area.setBorder(new EmptyBorder(10, 10, 10, 10));

        if (reports.isEmpty()) {
            area.setText("No reports available.");
        } else {
            for (FloodReport r : reports)
                area.append(String.format("Location: %s\nSeverity: %s\nTime: %s\nWater: %s\nRoutes: %s\n%s\n\n",
                        r.loc, r.sev, r.time, r.water, r.routes, repeat('-', 40)));
        }

        JButton closeBtn = new JButton("Close");
        closeBtn.addActionListener(e -> dialog.dispose());
        dialog.add(new JScrollPane(area), BorderLayout.CENTER);
        dialog.add(closeBtn, BorderLayout.SOUTH);
        dialog.setLocationRelativeTo(frame);
        dialog.setVisible(true);
    }

    private void showSafeAreasDialog() {
        JDialog dialog = new JDialog(frame, "Safe Areas", true);
        dialog.setSize(450, 450);
        dialog.setLayout(new BorderLayout());

        JTextArea area = new JTextArea();
        area.setEditable(false);
        area.setBackground(COLOR_BG);
        area.setForeground(Color.WHITE);
        area.setBorder(new EmptyBorder(10, 10, 10, 10));

        area.append("✅ SAFE AREAS (Low Risk)\n" + repeat('=', 30) + "\n");
        locations.forEach((k, v) -> {
            if (v.risk.equals("Low"))
                area.append("✓ " + k + "\n");
        });
        area.append("\n⚡ MODERATE RISK\n" + repeat('-', 20) + "\n");
        locations.forEach((k, v) -> {
            if (v.risk.equals("Medium"))
                area.append("⚠️ " + k + "\n");
        });
        area.append("\n🚫 HIGH RISK - AVOID\n" + repeat('-', 20) + "\n");
        locations.forEach((k, v) -> {
            if (v.risk.equals("High"))
                area.append("❌ " + k + "\n");
        });

        JButton closeBtn = new JButton("Close");
        closeBtn.addActionListener(e -> dialog.dispose());
        dialog.add(new JScrollPane(area), BorderLayout.CENTER);
        dialog.add(closeBtn, BorderLayout.SOUTH);
        dialog.setLocationRelativeTo(frame);
        dialog.setVisible(true);
    }

    private void addComponent(JPanel p, String label, JComponent comp) {
        JLabel l = new JLabel(label);
        l.setForeground(Color.WHITE);
        l.setAlignmentX(Component.CENTER_ALIGNMENT);
        p.add(l);
        p.add(Box.createVerticalStrut(5));
        p.add(comp);
        p.add(Box.createVerticalStrut(10));
    }

    private void addLegendItem(JPanel p, String text, Color c, GridBagConstraints gbc) {
        JPanel item = new JPanel(new FlowLayout(FlowLayout.LEFT));
        item.setBackground(COLOR_PANEL);
        JPanel box = new JPanel();
        box.setPreferredSize(new Dimension(20, 20));
        box.setBackground(c);
        JLabel lbl = new JLabel(text);
        lbl.setForeground(Color.WHITE);
        item.add(box);
        item.add(lbl);
        p.add(item, gbc);
    }

    private JButton createStyledButton(String text, Color bg) {
        JButton b = new JButton(text);
        b.setPreferredSize(new Dimension(200, 35));
        b.setBackground(bg);
        b.setForeground(Color.WHITE);
        b.setFocusPainted(false);
        b.setFont(new Font("Arial", Font.BOLD, 12));
        return b;
    }

    private String repeat(char ch, int count) {
        char[] chars = new char[count];
        Arrays.fill(chars, ch);
        return new String(chars);
    }

    static class LocationData {
        String risk;
        int gridX, gridY;

        LocationData(String r, int gx, int gy) {
            risk = r;
            gridX = gx;
            gridY = gy;
        }
    }

    static class FloodReport {
        String loc, sev, water, routes, time;

        FloodReport(String l, String s, String w, String r, String t) {
            loc = l;
            sev = s;
            water = w;
            routes = r;
            time = t;
        }
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(FloodLense2::new);
    }
}