<?php
// Turns the onboarding form summary into a PDF (returned as a string), using TCPDF.
// The summary is the plain-text block the page builds ("Label: value" lines,
// UPPERCASE section titles, "- Service: quantity" lines, "  Notes: ..." lines).

require_once __DIR__ . '/TCPDF/tcpdf.php';

// Field labels used in the form's summary (both the full and short brief).
function onboarding_pdf_labels()
{
    return ['Brand name', 'Website', 'Social media', 'Platforms to post on', 'About us',
        'Services or specialties to focus on', 'Target audience', 'Locations or branches', 'Main goals',
        'Brands or pages you admire', 'Do you have brand guidelines?', 'Link to your brand guidelines',
        'Content languages', 'Who approves content?', 'Does content need medical review?',
        'Main contact: name', 'Role', 'Email', 'Phone', 'Preferred start month',
        'Assets & attachments', 'Your name', 'Your email'];
}

function onboarding_pdf($summary, $brand)
{
    $blue = '#303FB4';
    $pink = '#D6226B';
    $muted = '#626682';
    $e = function ($s) { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };

    // Parse the summary into blocks.
    $lines = preg_split('/\r\n|\r|\n/', trim($summary));
    $briefRows = [];
    $sections = [];
    $current = null;
    $other = null;
    foreach ($lines as $i => $line) {
        if ($i === 0) continue;                       // title line ("CLIENT ONBOARDING FORM")
        if (trim($line) === '') { continue; }
        if ($other !== null) { $other[] = $line; continue; }
        if ($line === 'OTHER REQUESTS') { $other = []; $current = null; continue; }
        $isHeading = preg_match('/^[A-Z0-9 &\-\/]+$/', $line) && strpos($line, ':') === false;
        if ($isHeading) { $sections[] = ['title' => $line, 'items' => [], 'notes' => '']; $current = count($sections) - 1; continue; }
        if ($current !== null) {
            if (strpos($line, '- ') === 0) {
                $parts = explode(': ', substr($line, 2), 2);
                $sections[$current]['items'][] = [$parts[0], isset($parts[1]) ? $parts[1] : ''];
            } elseif (strpos(ltrim($line), 'Notes: ') === 0) {
                $sections[$current]['notes'] = substr(ltrim($line), 7);
            } elseif ($sections[$current]['notes'] !== '') {
                $sections[$current]['notes'] .= "\n" . $line;      // multi-line notes
            }
            continue;
        }
        // Brief fields: "Label: value". Labels are known, so split on the first label match;
        // a line without one is the next line of a multi-line answer.
        $matched = false;
        foreach (onboarding_pdf_labels() as $label) {
            if (strpos($line, $label . ': ') === 0) {
                $briefRows[] = [$label, substr($line, strlen($label) + 2)];
                $matched = true;
                break;
            }
        }
        if (!$matched) {
            if ($briefRows) { $briefRows[count($briefRows) - 1][1] .= "\n" . $line; }
            else { $briefRows[] = ['', $line]; }
        }
    }

    $html = '<h1 style="color:' . $blue . ';font-size:20pt;">Client onboarding form</h1>'
          . '<div style="font-size:13pt;font-weight:bold;">' . $e($brand) . '</div>'
          . '<div style="color:' . $muted . ';font-size:9pt;">Submitted ' . gmdate('j M Y, H:i') . ' UTC</div>';

    $html .= '<h2 style="color:' . $pink . ';font-size:13pt;">About the brand</h2>'
           . '<table cellpadding="5" style="font-size:10pt;">';
    foreach ($briefRows as $r) {
        $val = ($r[1] === '' || $r[1] === '-') ? '<span style="color:#A3A7C7;">&#8212;</span>' : nl2br($e($r[1]));
        $html .= '<tr><td width="34%" style="color:' . $muted . ';border-bottom:0.5px solid #E3E4F0;">' . $e($r[0]) . '</td>'
               . '<td width="66%" style="border-bottom:0.5px solid #E3E4F0;">' . $val . '</td></tr>';
    }
    $html .= '</table>';

    $html .= '<h2 style="color:' . $pink . ';font-size:13pt;">Selected services</h2>';
    if (!$sections) {
        $html .= '<p style="color:' . $muted . ';">No services selected.</p>';
    }
    foreach ($sections as $s) {
        $html .= '<h3 style="color:' . $blue . ';font-size:11pt;">' . $e(ucwords(strtolower($s['title']))) . '</h3>'
               . '<table cellpadding="5" style="font-size:10pt;">';
        foreach ($s['items'] as $it) {
            $html .= '<tr><td width="64%" style="border-bottom:0.5px solid #E3E4F0;">' . $e($it[0]) . '</td>'
                   . '<td width="36%" style="border-bottom:0.5px solid #E3E4F0;">' . $e($it[1]) . '</td></tr>';
        }
        if ($s['notes'] !== '') {
            $html .= '<tr><td colspan="2" style="color:' . $muted . ';"><b>Notes</b><br>' . nl2br($e($s['notes'])) . '</td></tr>';
        }
        $html .= '</table>';
    }

    if ($other !== null && trim(implode('', $other)) !== '') {
        $html .= '<h2 style="color:' . $pink . ';font-size:13pt;">Other requests</h2>'
               . '<p style="font-size:10pt;">' . nl2br($e(implode("\n", $other))) . '</p>';
    }

    $pdf = new TCPDF('P', 'mm', 'A4', true, 'UTF-8', false);
    $pdf->SetCreator('AdMedica website');
    $pdf->SetAuthor('AdMedica');
    $pdf->SetTitle('Onboarding form - ' . $brand);
    $pdf->setPrintHeader(false);
    $pdf->setFooterFont(['dejavusans', '', 8]);
    $pdf->setFooterData([98, 102, 130], [227, 228, 240]);
    $pdf->SetMargins(16, 16, 16);
    $pdf->SetAutoPageBreak(true, 18);
    $pdf->SetFont('dejavusans', '', 10);
    $pdf->AddPage();
    $pdf->writeHTML($html, true, false, true, false, '');
    return $pdf->Output('', 'S');
}
