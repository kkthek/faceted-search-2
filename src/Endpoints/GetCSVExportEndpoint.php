<?php
namespace DIQA\FacetedSearch2\Endpoints;

use DIQA\FacetedSearch2\ConfigTools;
use DIQA\FacetedSearch2\Model\Request\DocumentQuery;
use DIQA\FacetedSearch2\Utils\DocumentsResponseCsvSerializer;
use MediaWiki\Rest\Handler;
use MediaWiki\Rest\HttpException;
use MediaWiki\Rest\Response;
use Wikimedia\ParamValidator\ParamValidator;
use Exception;

class GetCSVExportEndpoint extends Handler {

    /**
     * @throws HttpException
     */
    public function execute(): Response {

        # Params parsing
        $queryParams = $this->getRequest()->getQueryParams();
        $filename = $queryParams['filename'] ?? 'export.csv';

        $jsonBody = $this->getRequest()->getBody();
        $documentQuery = DocumentQuery::fromJson($jsonBody);
        $documentQuery->limit = 10000;

        ConfigTools::initializeServersideConfigForExport($documentQuery);

        global $fs2gExtraPropertiesToRequest;
        $serializer = new DocumentsResponseCsvSerializer($fs2gExtraPropertiesToRequest);


        try {
            $client = ConfigTools::getFacetedSearchClient();
            $documentResponse = $client->requestDocuments($documentQuery);

            $csv = $serializer->serialize($documentResponse);
            $response = new Response($csv);
            $response->addHeader("Content-Disposition", "attachment; filename=\"$filename\"");
            $response->addHeader("Content-Type", "text/plain");

            return $response;
        } catch (Exception $e) {
            throw new HttpException("Fehler bei der Erzeugung des CSV-Exports: " . $e->getMessage(), 500);
        }
    }

    public function getParamSettings() {
        return [
            'filename' => [
                self::PARAM_SOURCE => 'query',
                ParamValidator::PARAM_TYPE => 'string',
                ParamValidator::PARAM_REQUIRED => false,
            ],
            'query' => [
                self::PARAM_SOURCE => 'body',
                ParamValidator::PARAM_TYPE => 'string',
                ParamValidator::PARAM_REQUIRED => true,
            ]
        ];
    }
}