/**
 * Faceted search 2
 *
 * (c) 2024 DIQA Projektmanagement GmbH
 *
 */
import React, {createContext, useEffect, useRef, useState} from 'react';
import ReactDOM, {Container} from 'react-dom/client';
import SearchBar from "app/ui/search-bar/search_bar_view";
import ResultView from "app/ui/search-results/result_view";
import Client from "app/common/client";
import DocumentQueryBuilder from "app/common/query_builders/document_query_builder";
import FacetView from "app/ui/facets/facet_view";
import SelectedFacetsView from "app/ui/facets/selected_facets_view";
import EventHandler from "app/common/event_handler";
import CategoryView from "app/ui/search-bar/category_view";
import SelectedCategoriesView from "app/ui/facets/selected_categories_view";
import NamespaceView from "app/ui/search-bar/namespace_view";
import FacetQueryBuilder from "app/common/query_builders/facet_query_builder";
import SortView from "app/ui/search-bar/sort_view";
import {SearchStateDocument, SearchStateFacet} from "app/common/datatypes";
import CategoryDropdown from "app/ui/search-bar/category_dropdown";
import {Divider, ThemeProvider} from "@mui/material";
import ErrorView from "app/ui/common/error_view";
import SaveSearchLink from "app/ui/search-bar/save_search_link";
import {WikiContextAccessor} from "app/common/wiki_context";
import RemoveAllFacetsButton from "app/ui/facets/remove_all_facets_button";
import "app/util/array_ext";
import TagCloudFacet from "app/ui/facets/tag_cloud";
import CategoryTree from "app/ui/facets/category_tree";
import DEFAULT_THEME from "app/custom_ui/theme";
import SelectedFacetsHeader from "app/ui/facets/selected_facets_header";
import {ErrorBoundary} from "react-error-boundary";
import ErrorComponent from "app/ui/common/error_component";
import {BarLoader} from "react-spinners";
import Box from "@mui/material/Box";
import Loader from "app/util/loader";
import QueryUtils from "app/util/query_utils";
import {initializeDevContext} from "app/util/dev_context";
import ConfigUtils from "app/util/config_utils";
import MaximizeButton from "app/ui/search-bar/maximize-button";
import CreateArticleLink from "app/ui/search-bar/create_article";
import HeaderExtensionPoint from "app/extensions/header_ep";
import ExportSearchAsQuery from "app/ui/search-bar/export_search_as_query";
import ExportSearchAsCsv from "app/ui/search-bar/export_search_as_csv";

const browserWindow = window as any;
const isInWikiContext = !!browserWindow.mw;
let wikiContext: WikiContextAccessor;
let client: Client;

export const WikiContext = createContext<WikiContextAccessor>(WikiContextAccessor.empty());

const currentDocumentsQueryBuilder = new DocumentQueryBuilder();
const currentFacetsQueryBuilder = new FacetQueryBuilder();

const urlParams = new URLSearchParams(window.location.search);
const storedQuery = urlParams.get('q');
const presetSearchText = urlParams.get('search');

// delay for typing in the text fields before a request is sent, in ms
export const TYPING_DELAY = 400;


function App() {
    const [searchStateDocument, setSearchStateDocument] = useState<SearchStateDocument>(ConfigUtils.emptySearchStateDocument());
    const [searchFacetState, setSearchFacetState] = useState<SearchStateFacet>(ConfigUtils.emptySearchStateFacet());
    const [expandedFacets, setExpandedFacets] = useState<string[]>([]);
    const [error, setError] = useState('');
    const [loadPromise, setLoadPromise] = useState<Promise<any>>(Promise.resolve());
    const restoreFromQuery = useRef(storedQuery !== null);

    const eventHandler = new EventHandler(
        currentDocumentsQueryBuilder,
        currentFacetsQueryBuilder,
        setSearchStateDocument,
        setSearchFacetState,
        setExpandedFacets,
        setError,
        setLoadPromise,
        wikiContext,
        client
    );

    const headerControlsOrder = wikiContext.config.fs2gHeaderControlOrder.calculatePermutation(
        ['sortView', 'searchView', 'saveSearchLink', 'createArticleLink', 'exportQueryLinks', 'exportSearchAsCsv', 'categoryDropDown']
    );
    const facetControlsOrder = wikiContext.config.fs2gFacetControlOrder.calculatePermutation(
        ['sortView', 'selectedFacetLabel', 'selectedFacetView', 'selectedCategoryView', 'removeAllFacets', 'divider',
            'facetView', 'categoryDropDown', 'categoryView', 'categoryTree', 'saveSearchLink']);

    const currentDocumentQuery = currentDocumentsQueryBuilder.build();

    useEffect(() => {
        restoreFromQueryAndTriggerUpdate();
    }, [restoreFromQuery]);

    const restoreFromQueryAndTriggerUpdate = function () {
        if (!restoreFromQuery.current) {
            return;
        }
        // Required because the facet query is not stored in the URL for length optimization reasons.
        // In case that the q-param is used, facet values/ranges must be re-created once
        const documentQuery = currentDocumentsQueryBuilder.build();
        eventHandler.onReplaceValues(documentQuery.propertyFacets);
        restoreFromQuery.current = false;
    };

    return <WikiContext.Provider value={wikiContext}>
        <ThemeProvider theme={DEFAULT_THEME}>
            <Box id={'fs-content'}>
                <Box height={'5px'} width={'100%'}>
                    <Loader loadPromise={loadPromise} loaderComponent={<BarLoader width={'100%'}/>}/>
                </Box>
                <Box id={'fs-header'} className={'fs-boxes'}>
                    {[
                        <SortView key={'sortView'}
                                  eventHandler={eventHandler}
                                  searchStateDocument={searchStateDocument}
                        />,
                        <SearchBar key={'searchBar'}
                                   eventHandler={eventHandler}
                                   query={currentDocumentQuery}
                        />,
                        <SaveSearchLink key={'saveSearchLink'}
                                        documentQuery={currentDocumentQuery}
                        />,
                        <CreateArticleLink key={'createArticleLink'}
                                           searchStateDocument={searchStateDocument}/>,
                        <ExportSearchAsQuery key={'exportSearchLinks'}
                                             documentQuery={currentDocumentQuery}
                        />,
                        <ExportSearchAsCsv key={'exportSearchAsCsv'}
                                           documentQuery={currentDocumentQuery}
                                           client={client}
                        />,
                        <CategoryDropdown key={'categoryView'}
                                          documentQuery={currentDocumentQuery}
                                          eventHandler={eventHandler}
                                          showLabel={false}
                        />
                    ].reorder(headerControlsOrder)}
                    <HeaderExtensionPoint key={'headerExtensionPoint'}
                                         client={client}
                                         searchStateDocument={searchStateDocument}
                                         searchStateFacets={searchFacetState}
                                         expandedFacets={expandedFacets}
                                         eventHandler={eventHandler}
                    />
                    <MaximizeButton key={'maximizeButton'}/>
                </Box>

                <NamespaceView key={'namespaceView'}
                               searchStateDocument={searchStateDocument}
                               eventHandler={eventHandler}
                />

                <TagCloudFacet key={'tagCloud'}
                               searchStateFacets={searchFacetState}
                               eventHandler={eventHandler}
                />

                <Box id={'fs-facets'} className={'fs-boxes fs-body'}>
                    {[
                        <SortView key={'sortView'}
                                  eventHandler={eventHandler}
                                  searchStateDocument={searchStateDocument}
                        />,
                        <SelectedFacetsHeader key={'selectedFacetHeader'}
                                              searchStateDocument={searchStateDocument}
                                              query={currentDocumentQuery}/>,

                        <SelectedFacetsView key={'selectedFacetView'}
                                            client={client}
                                            searchStateDocument={searchStateDocument}
                                            searchStateFacet={searchFacetState}
                                            expandedFacets={expandedFacets}
                                            eventHandler={eventHandler}
                                            setLoadPromise={setLoadPromise}

                        />,
                        <SelectedCategoriesView key={'selectedCategoryView'}
                                                searchStateDocument={searchStateDocument}
                                                eventHandler={eventHandler}
                        />,
                        <RemoveAllFacetsButton key={'removeAllFacets'}
                                               query={currentDocumentQuery}
                                               eventHandler={eventHandler}
                        />,
                        <Divider key={'divider'}/>,

                        <FacetView key={'facetView'}
                                   client={client}
                                   searchStateDocument={searchStateDocument}
                                   searchStateFacets={searchFacetState}
                                   expandedFacets={expandedFacets}
                                   eventHandler={eventHandler}
                                   setLoadPromise={setLoadPromise}
                        />,

                        <CategoryDropdown key={'categoryDropDown'}
                                          documentQuery={currentDocumentQuery}
                                          eventHandler={eventHandler}
                                          showLabel={true}
                        />,
                        <CategoryView key={'categoryView'}
                                      searchStateDocument={searchStateDocument}
                                      eventHandler={eventHandler}
                                      showLabel={true}
                        />,
                        <CategoryTree key={'categoryTree'}
                                      client={client}
                                      searchStateDocument={searchStateDocument}
                                      eventHandler={eventHandler}
                        />
                    ].reorder(facetControlsOrder)}
                </Box>
                <Box id={'fs-results'}>
                    <ResultView results={searchStateDocument?.documentResponse.docs ?? []}
                                numResults={searchStateDocument?.documentResponse.numResults ?? 0}
                                pageOffset={currentDocumentQuery.offset ?? 0}
                                eventHandler={eventHandler}
                                client={client}/>
                </Box>
                <ErrorView error={error} setError={setError}/>
            </Box>
        </ThemeProvider>
    </WikiContext.Provider>;
}


function applyQueryConstraints() {
    if (storedQuery !== null) {
        currentDocumentsQueryBuilder.withQueryFromJson(atob(storedQuery));
        currentFacetsQueryBuilder.updateBaseQuery(currentDocumentsQueryBuilder.build());
    } else {
        const defaultSortKey = wikiContext.config['fs2gDefaultSortOrder'];
        const defaultSort = ConfigUtils.getSortByKeyOrDefault(defaultSortKey);
        currentDocumentsQueryBuilder.clearSorts().withSort(defaultSort);

        if (wikiContext.isObjectConfigured('fs2gCategoryFilter')) {
            const firstCategory = wikiContext.getFirstInObject('fs2gCategoryFilter');
            currentDocumentsQueryBuilder.withCategoryFacet(firstCategory);
        }
        if (presetSearchText !== null) {
            currentDocumentsQueryBuilder.withSearchText(presetSearchText);
        }
    }
    currentDocumentsQueryBuilder.withLimit(wikiContext.config['fs2gHitsPerPage']);

    // facet values for tag cloud need to be restored always, even if the query comes from URL-param,
    // because the facet query is not stored and needs to be rebuilt from the document query
    QueryUtils.addTagCloudValueQueryIfNecessary(wikiContext, currentFacetsQueryBuilder);

}

function render(children: React.ReactNode) {
    const container = document.getElementById('root') as Container;
    const root = ReactDOM.createRoot(container);
    root.render(children);
}

function startApp(params: {
    client: Client,
    wikiContext: WikiContextAccessor
}) {
    client = params.client;
    wikiContext = params.wikiContext;
    applyQueryConstraints();
    render(<ErrorBoundary FallbackComponent={ErrorComponent}><App/></ErrorBoundary>);
}

if (isInWikiContext) {
    const accessor = WikiContextAccessor.fromMWConfig(browserWindow.mw);
    const wikiClient = new Client(accessor.getBackendProxyUrl());

    startApp({
        wikiContext: accessor,
        client: wikiClient,
    });
} else {
    initializeDevContext()
        .then(startApp)
        .catch((e) => render(<ErrorComponent error={e}/>));
}