<?php

namespace DIQA\FacetedSearch2\Solr;

use DIQA\FacetedSearch2\Model\Common\Datatype;
use DIQA\FacetedSearch2\Model\Common\MWTitle;
use DIQA\FacetedSearch2\Model\Common\Property;
use DIQA\FacetedSearch2\Model\Update\Document;
use DIQA\FacetedSearch2\Model\Update\PropertyValues;

/**
 * Builds Document objects from a JSON test data file.
 */
class JsonTestDataReader {

    private const TYPE_MAP = [
        'string'   => Datatype::STRING,
        'number'   => Datatype::NUMBER,
        'datetime' => Datatype::DATETIME,
        'boolean'  => Datatype::BOOLEAN,
        'wikipage' => Datatype::WIKIPAGE,
    ];

    /**
     * @param string $file path to the JSON file
     * @return Document[]
     */
    public static function load(string $file): array {
        $json = file_get_contents($file);
        if ($json === false) {
            throw new \RuntimeException("Cannot read test data file: $file");
        }
        $data = json_decode($json, true, 512, JSON_THROW_ON_ERROR);

        return array_map([self::class, 'createDocument'], $data['documents'] ?? []);
    }

    private static function createDocument(array $d): Document {
        $document = new Document(
            (string) $d['id'],
            $d['title'],
            $d['displayTitle'] ?? '',
            (int) ($d['namespace'] ?? 0)
        );

        $propertyValues = array_map([self::class, 'createPropertyValues'], $d['properties'] ?? []);

        $document->setPropertyValues($propertyValues)
            ->setFulltext($d['fulltext'] ?? '')
            ->setCategories($d['categories'] ?? [])
            ->setDirectCategories($d['directCategories'] ?? [])
            ->setTemplates($d['templates'] ?? []);

        if (isset($d['boost'])) {
            $document->setBoost((float) $d['boost']);
        }
        return $document;
    }

    private static function createPropertyValues(array $p): PropertyValues {
        $type = self::TYPE_MAP[$p['type']] ?? null;
        if ($type === null) {
            throw new \InvalidArgumentException(
                "Unknown datatype '{$p['type']}' for property '{$p['name']}'. Allowed: "
                . implode(', ', array_keys(self::TYPE_MAP)));
        }

        $values = $p['values'] ?? [];
        if ($type === Datatype::WIKIPAGE) {
            $values = array_map(
                fn(array $v) => new MWTitle($v['title'], $v['displayTitle'] ?? ''),
                $values
            );
        }
        return new PropertyValues(new Property($p['name'], $type), $values);
    }
}
