import {
    buyCoins,
    configureClient,
    fetchMyUser,
    getAuth0Client,
    getSub,
    login,
    logout,
    subscribe,
    unsubscribe,
    updateUI
} from "./auth0";
import {apiUrl} from "./cfg";
import {checkResError, handleResError} from "./utils";
import {fillLanguages} from "./languages";
import {getFileUrl, translateFile} from "./translations";

//const host = 'http://localhost:3000';

// Keep in step with FORMATS in src/formats/index.ts of subtitles-translate-api, and with `accept` in index.html.
const SUBTITLE_EXTENSIONS = ['srt', 'vtt', 'ass', 'ssa', 'sub', 'sbv', 'txt'];
const MAX_FILE_SIZE = 1_000_000; // the limit of the API

var globals = {
    paymentUrl: undefined,
};


const openSubscribeModal = async () => {
    subscribe();
    //document.getElementById('modal_subscribe').checked = true; // open modal
}
const setHandlers = async () => {
    document.getElementById('login-btn').addEventListener('click', async () => {
        login();
    });
    document.getElementById('logout-btn').addEventListener('click', async () => {
        logout();
    });
    document.getElementById('pricing-login').addEventListener('click', async () => {
        login();
    });
    document.getElementById('pricing-sub').addEventListener('click', async () => {
        openSubscribeModal();
    });

    document.getElementById('manage').addEventListener('click', async () => {
        document.getElementById('modal_manage').checked = true; // open modal
        const user = await fetchMyUser();
        const coins = user.usagesLeft;
        document.getElementById('coins').textContent = coins;
        const sub = await getSub();
        document.getElementById('coins').textContent = coins;
        if (sub) {
            document.getElementById('curr-period-end').textContent = new Date(sub.currentPeriodEnd).toISOString().split('T')[0];
            document.getElementById('next-payment-row').classList.toggle('hidden', sub.endsWithPeriod || !!sub.free);
            document.getElementById('free-until-end').classList.toggle('hidden', !sub.free);
            document.getElementById('unsub-btn').classList.toggle('hidden', sub.endsWithPeriod);
            document.getElementById('ends-with-period').classList.toggle('hidden', !sub.endsWithPeriod);
            if (sub.endsWithPeriod || sub.free) {
                return;
            }
            document.getElementById('next-payment').textContent = new Date(sub.nextPaymentDate).toISOString().split('T')[0];
            const formattedCurrency = sub.amountDue.toLocaleString('en-US', {
                style: 'currency',
                currency: sub.currency,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

            console.log(formattedCurrency);
            document.getElementById('amount').textContent = formattedCurrency;
        }
    });
    document.getElementById('unsub-btn').addEventListener('click', async () => {
        document.getElementById('modal_unsub').checked = true; // open modal
        //document.getElementById('modal_1').checked = false; // close modal
    });
    document.getElementById('subscribe-again-btn').addEventListener('click', async () => {
        openSubscribeModal();
    });
    document.getElementById('buy-coins-btn').addEventListener('click', async () => {
        buyCoins();
    });
    document.getElementById('unsub-yes').addEventListener('click', async () => {
        unsubscribe(document.getElementById('unsub-reason').value).then(() => {
            alert('done');
            window.location.reload();
        });
    });
};

function getTargetLang() {
    const targetLanguageInput = document.getElementById('target-language');
    const targetLanguage = targetLanguageInput.value; // Pobierz wartość z pola target-language
    return targetLanguage;
}

async function startTranslateFiles(fileInput, targetLanguage) {
    const files = fileInput.files;
    for (let i = 0; i < files.length; i++) {
        const loading = document.getElementById('loading-'+i);
        loading.classList.remove('hidden');
        await translateFile(files[i], targetLanguage, progress => {
            loading.innerText = `Translating... ${progress}%`;
        })
            .then(({id, warning}) => showTranslated(i, id, warning))
            .catch(err => {
                console.error(err);
                showError(i, `Error: ${err.message}`);
            }).finally(() => {
                loading.classList.add('hidden');
            });
    }
}

function showError(i, text) {
    const error = document.getElementById('error-'+i);
    error.classList.remove('hidden');
    error.innerText = text;
}

function showTranslated(i, id, warning) {
    const downloadButton = document.getElementById('download-btn-'+i);
    downloadButton.href = getFileUrl(id);
    downloadButton.classList.remove('hidden');
    if (warning) {
        showError(i, warning);
    }
}

async function fetchRandomSubtitles() {
    try {
        const response = await fetch(`${apiUrl}/subtitles/random`);
        await checkResError(response, false);
        const subtitles = await response.json();
        const latestSubtitlesDiv = document.querySelector('.random-subtitles');
        if (subtitles && subtitles.length > 0) {
            const ul = document.createElement('ul');
            ul.style.color = 'white';
            ul.style.listStyleType = 'none';
            ul.style.textAlign = 'center';
            ul.style.maxWidth = '600px';
            ul.style.overflowWrap = 'anywhere';
            ul.style.margin = '0 auto';
            subtitles.forEach(sub => {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = `${apiUrl}/subtitles/${sub.targetLanguage}/${sub.id}/${sub.filename}`;
                a.target = '_blank';
                a.style.color = 'white';
                a.style.textDecoration = 'underline';
                a.textContent = `${sub.filename} (${sub.targetLanguage.toUpperCase()})`;
                li.appendChild(a);
                ul.appendChild(li);
            });
            latestSubtitlesDiv.appendChild(ul);
        } else {
            latestSubtitlesDiv.innerHTML = '<p style="color:white; text-align: center;">-</p>';
        }
    } catch (error) {
        console.error('Błąd podczas pobierania najnowszych napisów:', error);
        document.querySelector('.latest-subtitles').innerHTML = '<p style="color:white; text-align: center;">Nie udało się załadować najnowszych napisów.</p>';
    }
}


async function fetchLatestSubtitles() {
    try {
        const response = await fetch(`${apiUrl}/subtitles/latest`);
        await checkResError(response, false);
        const subtitles = await response.json();
        const latestSubtitlesDiv = document.querySelector('.latest-subtitles');
        if (subtitles && subtitles.length > 0) {
            const ul = document.createElement('ul');
            ul.style.color = 'white';
            ul.style.listStyleType = 'none';
            ul.style.textAlign = 'center';
            ul.style.maxWidth = '600px';
            ul.style.overflowWrap = 'anywhere';
            ul.style.margin = '0 auto';
            subtitles.forEach(sub => {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = `${apiUrl}/subtitles/${sub.targetLanguage}/${sub.id}/${sub.filename}`;
                a.target = '_blank';
                a.style.color = 'white';
                a.style.textDecoration = 'underline';
                a.textContent = `${sub.filename} (${sub.targetLanguage.toUpperCase()})`;
                li.appendChild(a);
                ul.appendChild(li);
            });
            latestSubtitlesDiv.appendChild(ul);
        } else {
            latestSubtitlesDiv.innerHTML = '<p style="color:white; text-align: center;">-</p>';
        }
    } catch (error) {
        console.error('Błąd podczas pobierania najnowszych napisów:', error);
        document.querySelector('.latest-subtitles').innerHTML = '<p style="color:white; text-align: center;">Nie udało się załadować najnowszych napisów.</p>';
    }
}

let currentPage = 1;
let totalPages = 1;

async function fetchPaginatedSubtitles(page) {
    try {
        const limit = 10; // Number of items per page (still used for calculating 'start')
        const start = (page - 1) * limit;
        const response = await fetch(`${apiUrl}/subtitles/by-date?start=${start}`);
        await checkResError(response, false);
        const data = await response.json();
        const subtitles = data.subs;
        totalPages = data.totalPages;
        currentPage = data.currentPage || page;

        const subtitleListDiv = document.querySelector('.paginated-subtitles .subtitle-list');
        subtitleListDiv.innerHTML = ''; // Clear previous subtitles

        if (subtitles && subtitles.length > 0) {
            const ul = document.createElement('ul');
            ul.style.listStyleType = 'none';
            ul.style.padding = '0';
            subtitles.forEach(sub => {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = `${apiUrl}/subtitles/${sub.targetLanguage}/${sub.id}/${sub.filename}`;
                a.target = '_blank';
                a.style.color = 'white';
                a.style.textDecoration = 'underline';
                a.textContent = `${sub.filename} (${sub.targetLanguage.toUpperCase()})`;
                li.appendChild(a);
                ul.appendChild(li);
            });
            subtitleListDiv.appendChild(ul);
        } else {
            subtitleListDiv.innerHTML = '<p style="color:white; text-align: center;">No subtitles to display.</p>';
        }

        // Update pagination numbers
        const paginationNumbersDiv = document.getElementById('pagination-numbers');
        paginationNumbersDiv.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const pageLink = document.createElement('a');
            pageLink.href = '#';
            pageLink.textContent = i;
            pageLink.style.display = 'inline-block'; // so that the numbers wrap on a phone
            pageLink.style.margin = '0 5px';
            pageLink.style.color = 'white';
            pageLink.style.textDecoration = 'none';
            if (i === currentPage) {
                pageLink.style.fontWeight = 'bold';
                pageLink.style.textDecoration = 'underline';
            }
            pageLink.addEventListener('click', (e) => {
                e.preventDefault();
                fetchPaginatedSubtitles(i);
            });
            paginationNumbersDiv.appendChild(pageLink);
        }

        document.getElementById('prev-page').style.visibility = currentPage === 1 ? 'hidden' : 'visible';
        document.getElementById('next-page').style.visibility = currentPage === totalPages ? 'hidden' : 'visible';

    } catch (error) {
        console.error('Error fetching paginated subtitles:', error);
        document.querySelector('.paginated-subtitles .subtitle-list').innerHTML = '<p style="color:white; text-align: center;">Failed to load subtitles.</p>';
    }
}

document.addEventListener("DOMContentLoaded", async function () {
    console.log('DOMContentLoaded init...');

    document.querySelectorAll(".logged-in").forEach(el => el.classList.add("hidden"));
    document.querySelectorAll(".subbed").forEach(el => el.classList.add("hidden"));
    document.querySelectorAll(".logged-out").forEach(el => el.classList.remove("hidden"));
    document.querySelectorAll(".unsubbed").forEach(el => el.classList.add("hidden"));

    await setHandlers();
    await configureClient();
    await updateUI();
    fetchLatestSubtitles(); // Call function after DOM loaded
    fetchRandomSubtitles(); // Call function after DOM loaded
    fetchPaginatedSubtitles(currentPage); // Initial loading of paginated subtitles

    document.getElementById('prev-page').addEventListener('click', () => {
        if (currentPage > 1) {
            fetchPaginatedSubtitles(currentPage - 1);
        }
    });

    document.getElementById('next-page').addEventListener('click', () => {
        if (currentPage < totalPages) {
            fetchPaginatedSubtitles(currentPage + 1);
        }
    });

    const isAuthenticated = await getAuth0Client().isAuthenticated();

    if (isAuthenticated) {
        console.log('User is authenticated');
    }
    // NEW - check for the code and state parameters
    if (!isAuthenticated) {
        const query = window.location.search;
        if(query.includes('error=') && query.includes("state=")){
            const error = decodeURIComponent(query.split('error_description=')[1].split('&')[0]);
            console.error('Error: ', error);
            alert(error);
            return;
        }
        if (query.includes("code=") && query.includes("state=")) {

            // handle  http://localhost:1234/?error=access_denied&error_description=Email%20address%20not%20verified.%20Please%20verify%20your%20email%20before%20logging%20in.&state=QnhvMnJ2N3kyaU1RLjVnY3ExSUVmdFpkSGZYdWpFalFGTjdvQ0Y2Q2FrSg%3D%3D

            // Process the login state
            await getAuth0Client().handleRedirectCallback();
            await updateUI();

            // Use replaceState to redirect the user away and remove the querystring parameters
            console.log('Redirecting to remove query params');
            window.history.replaceState({}, document.title, "/");
        }
    }



    fillLanguages(document.getElementById('target-language'));
    const fileInput = document.getElementById('file');
    const filenamePreview = document.getElementById('filename-preview');
    const uploadText = document.getElementById('upload-text');
    const dropzoneContainer = document.getElementById('dropzone');
    const step2 = document.getElementById('step2');
    const step3 = document.getElementById('step3');
    //const loading = document.getElementById('loading');

    const getTranslationButton = document.getElementById('get-translation-btn');
    getTranslationButton.addEventListener('click', async () => {
        console.log('clicked.');

        //document.getElementById('upload-container').classList.add('hidden');
        //document.getElementById('highlights').classList.add('hidden');
        //getTranslationButton.classList.remove('hidden');
        //console.log('set up click');

        // clear input and hide step2
        //fileInput.value = '';
        //filenamePreview.textContent = '';
        try {
            const targetLanguage = getTargetLang();
            if (targetLanguage) {
                step2.classList.add('hidden');
                //loading.classList.remove('hidden');
                getTranslationButton.classList.add('hidden');
                await startTranslateFiles(fileInput, targetLanguage);
                //step2.classList.add('hidden');
                //loading.classList.add('hidden');
            } else {
                alert('Please choose the language.');
            }
        } catch (error) {
            handleResError(error);
        }

    });

    const dropzone = document.querySelector('.dropzone');
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-over');
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('drag-over');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');

        const files = e.dataTransfer.files;
        let fileTooBig = false;

        for (const file of files) {
            if (file.size > MAX_FILE_SIZE) {
                alert(`File ${file.name} is too big. Max is 1 MB.`);
                fileTooBig = true;
            }
        }

        if (fileTooBig) {
            return; // Przerywa, jeśli którykolwiek plik jest za duży
        }

        fileInput.files = files;
        handleFiles(files);
    });

    fileInput.addEventListener('change', (e) => {
        const files = e.target.files;
        const tooBig = [...files].find(file => file.size > MAX_FILE_SIZE);
        if (tooBig) {
            alert(`File ${tooBig.name} is too big. Max is 1 MB.`);
            fileInput.value = ''; // Wyczyszczenie wybranego pliku
            return;
        }
        handleFiles(files);
    });

    function validateFile(file) {
        const allowedExtensions = SUBTITLE_EXTENSIONS;
        const fileName = file.name;
        const fileExtension = fileName.split('.').pop().toLowerCase();

        if (!allowedExtensions.includes(fileExtension)) {
            alert("Invalid file type. Allowed extensions: " + allowedExtensions.join(', '));

            // Clear file input
            fileInput.value = ''; // Reset the value to clear the file input
            throw new Error('Invalid file type.');
        }
    }

    async function handleFiles(files) {

        const isAuthenticated = await getAuth0Client().isAuthenticated();

        if (isAuthenticated) {
                const user = await fetchMyUser();
                console.log({user})
                if(!user.premium) {
                    if(!user.usagesLeft) {
                        alert('You have no usages left. Subscribe to get more, it is free for 3 months.');
                        document.getElementById('pricing').scrollIntoView({behavior: 'smooth'});
                        return;
                    }
                    if (files.length !== 1) {
                        alert('Only one file allowed in free version.');
                        throw new Error('Only one file allowed in free version.');
                    }
                }
        } else {
            // navigate smoothly to #pricing el
            document.getElementById('pricing').scrollIntoView({behavior: 'smooth'});
            return;
        }


        if (!files[0]) {
            alert("Please select a file.");
            throw new Error('No file selected.');
        }
        if (files.length >20 ) {
            alert('Max files 20 at once.');
            throw new Error('Max files 20 at once.');
        }
        for (const f of files) {
            validateFile(f);
        }
        console.log({files})
        if (!files || files.length === 0) return;
        //const file = files[0];

        //filenamePreview.textContent = file.name;
        /*compile handlebars with files and put to filename-previews*/
        const filenamePreview = document.getElementById('filename-previews');
        filenamePreview.innerHTML = '';
        const templateSource = document.getElementById('files-template').innerHTML;
        const template = window.Handlebars.compile(templateSource);
        let tplObj = {files: [].slice.call(files).map((f, i) => ({name: f.name, index: i}))};
        console.log({tplObj})
        const html = template(tplObj);
        filenamePreview.innerHTML = html;
        filenamePreview.classList.remove('hidden');
        //uploadText.classList.add('hidden');
        dropzoneContainer.classList.add('hidden');
        step2.classList.remove('hidden');
    }

    console.log('DOMContentLoaded done.');
});
