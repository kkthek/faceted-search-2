<?php

if (version_compare('7.1.0', PHP_VERSION, '>')) {
    fwrite(
        STDERR,
        sprintf(
            'This version of PHPUnit is supported on PHP 7.1, PHP 7.2, and PHP 7.3.' . PHP_EOL .
            'You are using PHP %s (%s).' . PHP_EOL,
            PHP_VERSION,
            PHP_BINARY
        )
    );

    die(1);
}

if (!ini_get('date.timezone')) {
    ini_set('date.timezone', 'UTC');
}

foreach (array(__DIR__ . '/../../autoload.php', __DIR__ . '/../vendor/autoload.php', __DIR__ . '/vendor/autoload.php') as $file) {
    if (file_exists($file)) {
        define('COMPOSER_INSTALL', $file);

        break;
    }
}

unset($file);

if (!defined('COMPOSER_INSTALL')) {
    fwrite(
        STDERR,
        'You need to set up the project dependencies using Composer:' . PHP_EOL . PHP_EOL .
        '    composer install' . PHP_EOL . PHP_EOL .
        'You can learn all about Composer on https://getcomposer.org/.' . PHP_EOL
    );

    die(1);
}

$options = getopt('', array('prepend:'));

if (isset($options['prepend'])) {
    require $options['prepend'];
}

unset($options);

require COMPOSER_INSTALL;

use DIQA\FacetedSearch2\ConfigTools;
use DIQA\FacetedSearch2\Solr\JsonTestDataReader;
use DIQA\FacetedSearch2\Solr\TestData;

require_once '../dev/dev-config.php';
setConfigForDevContext();

$documentUpdater = ConfigTools::getFacetedSearchUpdateClient();
if ($documentUpdater->existsIndex()) {
    $documentUpdater->deleteIndex();
}
$documentUpdater->initIndex();
$documentUpdater->refreshIndex();

require_once 'JsonTestDataReader.php';
$documents = [
    TestData::generateData(), TestData::generateData2(), TestData::generateData3(),
    TestData::generateData4(), TestData::generateData5(), TestData::generateData6(),
];

// additional test data from JSON (skip with: php importTestdata.php --skip-json)
if (!in_array('--skip-json', $argv ?? [], true)) {
    $jsonDocuments = JsonTestDataReader::load(__DIR__ . '/resources/test-data/documents.json');
    $documents = array_merge($documents, $jsonDocuments);
    echo count($jsonDocuments) . " documents loaded from JSON" . PHP_EOL;
}

$documentUpdater->updateDocuments(...$documents);
$documentUpdater->refreshIndex();
echo "Test data imported successfully";
echo PHP_EOL;