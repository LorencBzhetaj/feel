<?php
/* STAGING: nxjerr HTML-në e një faqeje me WordPress-in e serverit (QA pa Basic Auth). php render.php /url/ — nga rrënja e staging-ut */
$_SERVER['HTTP_HOST'] = $_SERVER['SERVER_NAME'] = 'staging.feelalbania.com';
$_SERVER['REQUEST_URI'] = $argv[1]; $_SERVER['HTTPS'] = 'on'; $_SERVER['REQUEST_METHOD'] = 'GET'; $_SERVER['SERVER_PORT'] = 443;
define( 'WP_USE_THEMES', true );
require getcwd() . '/wp-blog-header.php';
