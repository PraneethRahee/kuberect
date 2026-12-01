
import winston, { Logger } from 'winston';

import {
    ElasticsearchTransformer,
    ElasticsearchTransport,
    LogData,
    Transformer
} from 'winston-elasticsearch';

// Converts Winston log data into Elasticsearch format
const esTransformer: Transformer = (logData: LogData) => {
    return ElasticsearchTransformer(logData);
};

// Creates and configures a Winston logger
export const winstonLogger = (
    elasticsearchNode: string,
    name: string,
    level: string
): Logger => {

  // Configuration for console and Elasticsearch
    const options = {
        console: {
            level,
            handleExceptions: true,
            json: false,
            colorize: true
        },

        elasticsearch: {
            level,
            transformer: esTransformer,
            clientOpts: {
                node: elasticsearchNode,
                maxRetries: 2,
                requestTimeout: 10000,
                sniffOnStart: false
            }
        }
    };

  // Create Elasticsearch transport
    const esTransport = new ElasticsearchTransport(
        options.elasticsearch
    );

  // Create Winston logger with two transports
    const logger: Logger = winston.createLogger({
        exitOnError: false,
        defaultMeta: {
        service: name
        },
        transports: [
        new winston.transports.Console(options.console),
        esTransport
        ]
    });

    return logger;
};
