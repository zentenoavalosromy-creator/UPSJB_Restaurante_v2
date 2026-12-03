<?php

use Illuminate\Support\Facades\Route;

// Interfaz de D'RAFFI (login + dashboard). La lógica corre en public/js/app.js
Route::view('/', 'index')->name('home');
