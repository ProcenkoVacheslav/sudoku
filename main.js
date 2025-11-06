const digits = document.getElementById('digits');
const digit_count = document.getElementById('counts');
const board = document.getElementById('board');
const error_counter = document.getElementById('error-counter');
const difficulties_block = document.getElementById('difficulties-block');
const start_button = document.getElementById('start-game-button');
const start_menu = document.getElementById('start-menu');
const end_menu = document.getElementById('end-menu');
const game_over_text = document.getElementById('game-over-text');
const retry_button = document.getElementById('retry-button');

const eraser = document.querySelector('.ri-eraser-line');
const clere = document.querySelector('.ri-reply-line');
const hint = document.querySelector('.ri-pencil-line');

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const hintBlock = '<div class="hints"><p>1</p><p>2</p><p>3</p><p>4</p><p>5</p><p>6</p><p>7</p><p>8</p><p>9</p></div>';
const hintBlockPart = '<div class="hints">';

var counts = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
}

var tileSelected = null;
var numSelected = null;
var eraser_flag = false;
var hint_flag = false;
var errors = 0;

var sudokuSolution;
var sudokuLevel;
var difficulty = 'easy';

const difficulties = {
    'easy': [60, 'Легкая'],
    'middle': [50, 'Средняя'],
    'hard': [40, 'Трудная'],
    'epic': [20, 'Эпическая'],
};

listOfOperations = [];

window.onload = function() {
    setStarter();
}

function setStarter() {
    for (let [key, value] of Object.entries(difficulties)) {
        var difficultie_p = document.createElement('p');

        difficultie_p.id = key;
        difficultie_p.classList.add('difficultie-button');
        difficultie_p.innerText = value[1];
        if (key == 'easy') {
            difficultie_p.classList.add('difficultie-button-active')
        }
        difficultie_p.addEventListener('click', selectDifficultie)

        difficulties_block.appendChild(difficultie_p);
    }
}

function selectDifficultie() {
    difficulty = this.id;
    this.classList.add('difficultie-button-active');

    const difficultie_buttons = document.querySelectorAll('.difficultie-button');

    for (const difficultie_button of difficultie_buttons) {
        if (difficultie_button.id != this.id) {
            difficultie_button.classList.remove('difficultie-button-active');
        }
    }
}

start_button.addEventListener('click', function() {
    start_menu.style.display = 'none';
    setGame();
})

function setGame() {

    sudokuSolution = createSudokuSolution();
    sudokuLevel = createSudokuLevel(sudokuSolution, difficulty);
    
    for (let digit = 1; digit <= 9; digit++) {
        let number = document.createElement('div');
        number.id = digit;
        number.innerText = digit;
        number.classList.add('digit');
        number.addEventListener('click', selectNumber);
        digits.appendChild(number);
    }

    for (let row = 0; row < 9; row++) {
        for (let column = 0; column < 9; column++) {
            let tile = document.createElement('div');

            if (sudokuLevel[row][column] != 0) {
                let tileText = sudokuLevel[row][column].toString();
                counts[sudokuLevel[row][column]] += 1;
                tile.innerText = tileText;
            }
            else {
                tile.innerHTML = hintBlock;
            }

            tile.id = column.toString() + '-' + row.toString();
            tile.classList.add('tile');
            tile.addEventListener('click', setTileNumber);
            board.appendChild(tile);
        }
    }

    for (let digit = 1; digit <= 9; digit++) {
        let number = document.createElement('div');
        number.id = digit.toString() + '-help';
        number.innerText = 9 - counts[digit];
        number.classList.add('digit-help');
        digit_count.appendChild(number);
    }
}

function createSudokuSolution() {
    var matrix = [];

    for (let row = 0; row < 9; row++) {
        var newRow = [];

        while (newRow.length != 9) {
            var number = numbers[getRandom(9)];
            var repeatCounter = 0;

            var flag = false;

            while (!isValid(matrix, newRow, number)) {
                var number = numbers[getRandom(9)];
                repeatCounter += 1;
                if (repeatCounter == 9) {
                    newRow = [];
                    flag = true;
                    break;
                }
            }
            if (!flag) {
                newRow.push(number)
            }
        }
        matrix.push(newRow);
    }

    return matrix;
}

function createSudokuLevel(sudoku, difficulty) {

    level = structuredClone(sudoku);

    var totalCount = 81 - difficulties[difficulty][0];
    var deletedPositions = [];

    for (let _ = 0; _ < totalCount; _++) {
        var posX = getRandom(9);
        var posY = getRandom(9);

        var totalPosition = [posX, posY];

        while (deletedPositions.includes(totalPosition)) {
            posX = getRandom(9);
            posY = getRandom(9);

            totalPosition = (posX, posY);
        }

        deletedPositions.push(totalPosition);
        level[totalPosition[0]][totalPosition[1]] = 0;
    }

    return level;

}

function getRandom(max) {
  return Math.floor(Math.random() * max);
}

function isValid(matrix, newLine, number) {
    if (newLine.includes(number)) {
        return false;
    }
    for (const row of matrix) {
        if(row[newLine.length] == number) {
            return false
        }
    }

    if ((matrix.length + 2) % 3 == 0) {
        return !numberInRow(matrix, number, -1, newLine.length);
    }
    if ((matrix.length + 1) % 3 == 0) {
        return !(numberInRow(matrix, number, -1, newLine.length) || numberInRow(matrix, number, -2, newLine.length));
    }

    return true;
}

function numberInRow(matrix, number, y, x) {
    var checkingRow = matrix[matrix.length + y];

    var deltaX1 = 1;
    var deltaX2 = 2;

    for (let i = 0; i < 3; i++) {
        if ((x + 3 - i) % 3 == 0) {
            if (checkNeighboringCells(checkingRow, number, x, deltaX1, deltaX2)) {
                return true;
            }
        }

        if (i == 0) {
            deltaX1 -= 2;
            deltaX2 -= 1;
        }
        else if (i == 1) {
            deltaX1 -= 1;
            deltaX2 -= 2;
        }
        else {
            deltaX1 -= 1;
            deltaX2 -= 1;
        }
    }
    return false;
}

function checkNeighboringCells(row, number, x, deltaX1, deltaX2) {
    var index1 = x + deltaX1;
    var index2 = x + deltaX2;

    if (x + deltaX1 == -1) {
        index1 = row.length - 1
    }
    if (x + deltaX2 == -1) {
        index2 = row.length - 1
    }

    return row[index1] == number || row[index2] == number;

}

function selectNumber() {

    const tiles = document.querySelectorAll('.tile');

    if (numSelected == this) {
        numSelected.classList.remove('digit-selected');
        removeTileHover(numSelected.innerText, tiles);
        numSelected = null;
        return
    }

    if (numSelected != null) {
        numSelected.classList.remove('digit-selected');
        removeTileHover(numSelected.innerText, tiles);
    }

    numSelected = this;
    numSelected.classList.add('digit-selected');
    
    eraser_flag = false;
    eraser.classList.remove('tool-hover')

    for (const tile of tiles) {
        if (tile.innerText == numSelected.innerText) {
            tile.classList.add('hover-tile');
        }
    }

}

function removeTileHover(number, tiles) {
    for (const tile of tiles) {
        if (tile.innerText == number) {
            tile.classList.remove('hover-tile');
        }
    }
}

function setTileNumber() {
    const [x, y] = this.id.split('-');

    if (this.innerHTML.includes(hintBlockPart) && hint_flag == false) {
        if (numSelected != null) {
            var cur_number = parseInt(numSelected.innerText);

            var hints_p = this.children[0].children;

            var hintsList = [];

            for (let hint_count= 0; hint_count < 9; hint_count++) {
                if (hints_p[hint_count].style.color == 'red') {
                    hintsList.push(hint_count);
                }
            }

            this.innerText = cur_number;

            operation = {
                'operation_name': 'set_number',
                'operation_number': cur_number,
                'operation_position': [y, x],
                'active_hints': hintsList,
            };

            listOfOperations.push(operation);

            counts[cur_number] += 1;
            var digit_element = document.getElementById(`${cur_number}-help`);
            digit_element.innerText = (9 - counts[cur_number]);

            if (sudokuSolution[y][x] != cur_number) {
                this.classList.add('error-tile');
                errors += 1;
                error_counter.innerText = errors;
                if (errors == 3) {
                    gameOver('error');
                }
            }
            else {
                this.classList.add('hover-tile');
                var win_flag = true;

                for (let counts_counter = 1; counts_counter <= Object.keys(counts).length; counts_counter++) {
                    console.log(counts[counts_counter]);
                    if (counts[counts_counter] != 9) {
                        console.log('asd');
                        win_flag = false;
                        break;
                    }
                }

                if (win_flag == true) {
                    gameOver('success');
                }
            }
        }
    }
    if (eraser_flag == true) {
        if (sudokuLevel[y][x] == 0 && parseInt(this.innerText) != sudokuSolution[y][x]) {
            var cur_number = parseInt(this.innerText);
            this.innerHTML = hintBlock;

            counts[cur_number] -= 1;
            var digit_counts = document.querySelectorAll('.digit-help');
            digit_counts[cur_number - 1].innerText = (9 - counts[cur_number]);

            operation = {
                'operation_name': 'clere_number',
                'operation_number': cur_number,
                'operation_position': [y, x],
            };

            listOfOperations.push(operation);

            this.classList.remove('error-tile');
        }
    }
    if (hint_flag == true && this.innerHTML.includes(hintBlockPart)) {
        var hints_p = this.children[0].children;
        for (const hint_p of hints_p) {
            if (hint_p.innerText == numSelected.innerText) {
                if (hint_p.style.color != 'red') {
                    hint_p.style.color = 'red';
                } 
                else {
                    hint_p.style.color = 'transparent';
                }
            }
        }
    }
}

function gameOver(result) {
    var gameOverText = 'Увы, вы проиграли:('
    if (result == 'success') {
        gameOverText = 'Поздравляю, вы выиграли!!!'
    }

    end_menu.style.display = 'block';
    game_over_text.innerText = gameOverText
}

retry_button.addEventListener('click', function(event) {
    restartGame();
    end_menu.style.display = 'none';
    start_menu.style.display = 'flex';
});

function restartGame() {
    board.innerHTML = '';
    digits.innerHTML = '';
    digit_count.innerHTML = '';

    counts = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
        6: 0,
        7: 0,
        8: 0,
        9: 0,
    }

    tileSelected = null;
    numSelected = null;
    eraser_flag = false;
    errors = 0;
    error_counter.innerText = errors;

    const difficultie_buttons = document.querySelectorAll('.difficultie-button');
    difficultie_buttons[0].classList.add('difficultie-button-active');
    for (let difficultie_counter = 1; difficultie_counter < Object.keys(difficulties).length; difficultie_counter++) {
        difficultie_buttons[difficultie_counter].classList.remove('difficultie-button-active');
    }
}

eraser.addEventListener('click', function(event) {
    if (event.target.classList.contains('tool-hover')) {
        event.target.classList.remove('tool-hover');
        eraser_flag = false;
    }
    else {
        event.target.classList.add('tool-hover');
        eraser_flag = true;

        const tiles = document.querySelectorAll('.tile');

        if (numSelected != null) {
            numSelected.classList.remove('digit-selected');
            removeTileHover(numSelected.innerText, tiles);
            numSelected = null;
        }
    }
    
});

clere.addEventListener('click', function(event) {

    if (listOfOperations.length == 0) {
        return;
    }

    eraser_flag = false;

    var operation = listOfOperations[listOfOperations.length - 1];

    const pos = operation['operation_position'];
    x = parseInt(pos[0]);
    y = parseInt(pos[1]);

    const tiles = document.querySelectorAll('.tile');
    var cur_tile = tiles[x * 9 + y];

    var cur_number = parseInt(operation['operation_number']);

    if (operation['operation_name'] == 'set_number') {

        if (numSelected != null) {
            numSelected.classList.remove('digit-selected');
            removeTileHover(numSelected.innerText, tiles);
            numSelected = null;
        }

        cur_tile.classList.remove('error-tile');

        cur_tile.innerHTML = hintBlock;

        var hints_p = cur_tile.children[0].children;
        var cur_hints = operation['active_hints'];

        for (let hint_counter = 0; hint_counter < cur_hints.length; hint_counter++) {
            hints_p[hint_counter].style.color = 'red';
        }

        counts[cur_number] -= 1;
        var digit_counts = document.querySelectorAll('.digit-help');
        digit_counts[cur_number - 1].innerText = (9 - counts[cur_number]);

    }

    else if (operation['operation_name'] == 'clere_number') {
        cur_tile.innerText = cur_number;
        cur_tile.classList.add('error-tile');
    }

    listOfOperations.pop();
});

hint.addEventListener('click', function(event) {
    eraser.classList.remove('tool-hover');
    eraser_flag = false;
    
    if (hint.classList.contains('tool-hover')) {
        hint.classList.remove('tool-hover');
        hint_flag = false;
    }
    else {
        hint.classList.add('tool-hover');
        hint_flag = true;
    }   
});
