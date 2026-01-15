const fs = require('fs');
const path = require('path');

const TALKS_FILE = path.join(__dirname, 'talks.json');
const TEMPLATE_FILE = path.join(__dirname, 'template.html');
const STYLE_FILE = path.join(__dirname, 'style.css');
const SCRIPT_FILE = path.join(__dirname, 'script.js');
const OUTPUT_FILE = path.join(__dirname, 'index.html');

function formatTime(date) {
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0' + minutes : minutes;
    return `${hours}:${minutes} ${ampm}`;
}

function generateScheduleHtml(talks) {
    let scheduleHtml = '';
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

    const lunchBreakTalkIndex = 3; // After the 3rd talk

    for (let i = 0; i < talks.length; i++) {
        const talk = talks[i];

        // Add talk
        const talkStartTime = formatTime(currentTime);
        currentTime.setMinutes(currentTime.getMinutes() + talk.duration);
        const talkEndTime = formatTime(currentTime);

        scheduleHtml += `
            <div class="schedule-item talk" data-categories="${talk.categories.map(c => c.toLowerCase()).join(' ')}">
                <span class="time">${talkStartTime} - ${talkEndTime}</span>
                <h3>${talk.title}</h3>
                <p class="speakers">Speakers: ${talk.speakers.join(', ')}</p>
                <p class="categories">
                    ${talk.categories.map(cat => `<span>${cat}</span>`).join('')}
                </p>
                <p>${talk.description}</p>
            </div>
        `;

        // Add transition time
        currentTime.setMinutes(currentTime.getMinutes() + 10); // 10 minutes transition

        // Add lunch break after the 3rd talk
        if (i === lunchBreakTalkIndex - 1) { // talks are 0-indexed
            const lunchStartTime = formatTime(currentTime);
            currentTime.setMinutes(currentTime.getMinutes() + 60); // 1 hour lunch
            const lunchEndTime = formatTime(currentTime);
            scheduleHtml += `
                <div class="schedule-item break">
                    <span class="time">${lunchStartTime} - ${lunchEndTime}</span>
                    <h3>Lunch Break</h3>
                </div>
            `;
            currentTime.setMinutes(currentTime.getMinutes() + 10); // 10 minutes transition after lunch
        }
    }
    return scheduleHtml;
}

try {
    const talks = JSON.parse(fs.readFileSync(TALKS_FILE, 'utf8'));
    let templateHtml = fs.readFileSync(TEMPLATE_FILE, 'utf8');
    const styleCss = fs.readFileSync(STYLE_FILE, 'utf8');
    const scriptJs = fs.readFileSync(SCRIPT_FILE, 'utf8');

    const scheduleHtml = generateScheduleHtml(talks);

    templateHtml = templateHtml.replace('<style id="inlined-css"></style>', `<style>${styleCss}</style>`);
    templateHtml = templateHtml.replace('<script id="inlined-js"></script>', `<script>${scriptJs}</script>`);
    templateHtml = templateHtml.replace('<!-- Schedule will be injected here by Node.js -->', scheduleHtml);

    fs.writeFileSync(OUTPUT_FILE, templateHtml);
    console.log(`Successfully generated ${OUTPUT_FILE}`);
} catch (error) {
    console.error('Error generating website:', error);
}
